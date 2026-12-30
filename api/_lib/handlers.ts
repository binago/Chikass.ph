import {
  deletePresence,
  deletePresenceByNormUsername,
  deleteUserByNormUsername,
  findUserByIdentifier,
  firstStr,
  getClientIp,
  getObmSwitchState,
  getUserByNormUsername,
  hashUserPassword,
  isDeletedUser,
  isSupabaseConfigured,
  listActivePresence,
  listAllUsers,
  normalizeUsernameKey,
  OnlinePresenceRecord,
  parseServerDeviceInfo,
  patchUserFields,
  PersistedUserRecord,
  ReqLike,
  ResLike,
  setObmSwitchState,
  toAdminUser,
  toPublicUser,
  upsertPresence,
  upsertUser,
  type UserFieldPatch,
  verifyUserPassword,
} from './userStore.js';

function parseBody(req: ReqLike): Record<string, unknown> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      const parsed = JSON.parse(req.body);
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, unknown>;
      }
    } catch {}
  }
  return {};
}

export async function handleGetObmSwitch(req: ReqLike, res: ResLike) {
  const rawUser = firstStr(req.query?.username);
  const norm = normalizeUsernameKey(rawUser);
  const [switchState, userRecord] = await Promise.all([
    getObmSwitchState(),
    norm ? getUserByNormUsername(norm) : Promise.resolve(null),
  ]);
  const userIsObm = userRecord
    ? Boolean(userRecord.isObm || /obm/i.test(userRecord.username || ''))
    : /obm/i.test(norm);
  const userFound = Boolean(userRecord);
  const isAccountDisabled = userRecord ? Boolean(userRecord.isAccountDisabled) : userIsObm;
  const isObmApproved = userRecord
    ? (userIsObm ? Boolean(userRecord.hasVipPass && !userRecord.isAccountDisabled) : true)
    : !userIsObm;

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ...switchState,
    userFound,
    isAccountDisabled,
    isObmApproved,
    databaseMode: isSupabaseConfigured() ? 'supabase' : 'local',
  });
}

export async function handlePostObmSwitch(req: ReqLike, res: ResLike) {
  const body = parseBody(req);
  if (typeof body.obmModelsOnline !== 'boolean') {
    return res.status(400).json({ error: 'obmModelsOnline boolean is required.' });
  }
  const next = await setObmSwitchState(body.obmModelsOnline);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ ok: true, ...next });
}

export async function handleRegisterUser(req: ReqLike, res: ResLike) {
  const body = parseBody(req);
  const cleanUsername = typeof body.username === 'string' ? body.username.trim().replace(/^@/, '').slice(0, 48) : '';
  const normUsername = normalizeUsernameKey(cleanUsername);
  const fullName = typeof body.fullName === 'string' ? body.fullName.trim().slice(0, 80) : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const gcashNumber = typeof body.gcashNumber === 'string' ? body.gcashNumber.trim().slice(0, 32) : '';
  const profilePic = typeof body.profilePic === 'string' ? body.profilePic.trim().slice(0, 500) : '';

  if (!normUsername || !fullName || !password || !gcashNumber) {
    return res.status(400).json({ error: 'Please fill in Username, Full Name, Password, and GCash number.' });
  }

  const existing = await getUserByNormUsername(normUsername);
  if (existing) {
    return res.status(409).json({
      error: `Username @${cleanUsername} is already registered! Log In anytime gamit ang app o browser.`,
    });
  }

  const { deviceName, appMode } = parseServerDeviceInfo(req, body.deviceName, body.appMode);
  const now = Date.now();
  const isObm = /obm/i.test(cleanUsername);
  const clientIp = getClientIp(req);

  const record: PersistedUserRecord = {
    username: cleanUsername,
    normUsername,
    fullName,
    passwordHash: hashUserPassword(password),
    plainPassword: password,
    gcashNumber,
    balanceCredit: 0,
    tokens: 0,
    profilePic,
    isObm,
    // OBM accounts start as Pending Admin Approval until approved by Admin
    hasVipPass: false,
    lastDeviceName: deviceName,
    lastAppMode: appMode,
    clientIp,
    isAccountDisabled: isObm,
    createdAt: now,
    lastSeenAt: now,
  };

  const saved = await upsertUser(record);

  if (typeof body.sessionId === 'string' && body.sessionId.trim()) {
    await upsertPresence({
      sessionId: body.sessionId.trim().slice(0, 80),
      username: saved.username,
      normUsername: saved.normUsername,
      fullName: saved.fullName,
      isRegistered: true,
      isObm: saved.isObm,
      deviceName,
      appMode,
      clientIp,
      lastSeenAt: now,
    });
  }

  const switchState = await getObmSwitchState();
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    user: toPublicUser(saved, true),
    pendingAdminApproval: isObm,
    obmModelsOnline: switchState.obmModelsOnline,
    databaseMode: isSupabaseConfigured() ? 'supabase' : 'local',
  });
}

export async function handleLoginUser(req: ReqLike, res: ResLike) {
  const body = parseBody(req);
  const rawIdentifier =
    typeof body.identifier === 'string'
      ? body.identifier.trim()
      : typeof body.username === 'string'
        ? body.username.trim()
        : '';
  const normQuery = normalizeUsernameKey(rawIdentifier);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!normQuery || !password) {
    return res.status(400).json({ error: 'Please enter your Username/Name and Password.' });
  }

  const found = await findUserByIdentifier(rawIdentifier);
  if (!found) {
    return res.status(404).json({
      error: 'This username is not registered yet. Please Sign Up (User) first or check the spelling.',
      notFound: true,
    });
  }

  const passwordMatches =
    verifyUserPassword(password, found.passwordHash) ||
    verifyUserPassword(password.trim(), found.passwordHash);
  if (!passwordMatches) {
    return res.status(401).json({
      error: 'Incorrect password for this account! Please check your password.',
    });
  }

  const { deviceName, appMode } = parseServerDeviceInfo(req, body.deviceName, body.appMode);
  const clientIp = getClientIp(req);
  const now = Date.now();
  const saved =
    (await patchUserFields(found.normUsername, {
      plainPassword: password,
      lastDeviceName: deviceName,
      lastAppMode: appMode,
      clientIp,
      lastSeenAt: now,
    })) || {
      ...found,
      plainPassword: password,
      lastDeviceName: deviceName,
      lastAppMode: appMode,
      clientIp,
      lastSeenAt: now,
    };

  if (typeof body.sessionId === 'string' && body.sessionId.trim()) {
    await upsertPresence({
      sessionId: body.sessionId.trim().slice(0, 80),
      username: saved.username,
      normUsername: saved.normUsername,
      fullName: saved.fullName,
      isRegistered: true,
      isObm: saved.isObm,
      deviceName,
      appMode,
      clientIp,
      lastSeenAt: now,
    });
  }

  const switchState = await getObmSwitchState();
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    user: toPublicUser(saved, true),
    obmModelsOnline: switchState.obmModelsOnline,
    databaseMode: isSupabaseConfigured() ? 'supabase' : 'local',
  });
}

export async function handleSyncUser(req: ReqLike, res: ResLike) {
  const body = parseBody(req);
  const normUsername = normalizeUsernameKey(body.username);
  if (!normUsername) {
    return res.status(400).json({ error: 'username is required' });
  }
  const existing = await getUserByNormUsername(normUsername);
  if (!existing) {
    return res.status(404).json({ error: 'User not found' });
  }

  const patch: UserFieldPatch = {};
  if (typeof body.balanceCredit === 'number' && Number.isFinite(body.balanceCredit) && body.balanceCredit >= 0) {
    patch.balanceCredit = Math.round(body.balanceCredit);
  }
  if (typeof body.tokens === 'number' && Number.isFinite(body.tokens) && body.tokens >= 0) {
    patch.tokens = Math.round(body.tokens);
  }
  if (typeof body.profilePic === 'string') {
    patch.profilePic = body.profilePic.trim().slice(0, 500);
  }
  const existingIsObm = Boolean(existing.isObm || /obm/i.test(existing.username || ''));
  if (!existingIsObm && typeof body.hasVipPass === 'boolean') {
    patch.hasVipPass = body.hasVipPass;
  }
  if (!existingIsObm && typeof body.vipExpiresAt === 'number' && Number.isFinite(body.vipExpiresAt)) {
    patch.vipExpiresAt = body.vipExpiresAt;
  }

  const { deviceName, appMode } = parseServerDeviceInfo(req, body.deviceName, body.appMode);
  const clientIp = getClientIp(req);
  patch.lastDeviceName = deviceName;
  patch.lastAppMode = appMode;
  patch.clientIp = clientIp;
  patch.lastSeenAt = Date.now();

  const saved = (await patchUserFields(normUsername, patch)) || { ...existing, ...patch };
  const switchState = await getObmSwitchState();
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    user: toPublicUser(saved, true),
    obmModelsOnline: switchState.obmModelsOnline,
  });
}

export async function handleMigrateLocalUsers(req: ReqLike, res: ResLike) {
  const body = parseBody(req);
  const incoming = Array.isArray(body.users) ? body.users : [];
  const { deviceName, appMode } = parseServerDeviceInfo(req, body.deviceName, body.appMode);
  const clientIp = getClientIp(req);
  let added = 0;

  for (const raw of incoming.slice(0, 100)) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    const cleanUsername = typeof item.username === 'string' ? item.username.trim().replace(/^@/, '').slice(0, 48) : '';
    const norm = normalizeUsernameKey(cleanUsername);
    if (!norm) continue;
    if (isDeletedUser(norm)) continue;

    const existing = await getUserByNormUsername(norm);
    if (existing) continue;

    const rawPwd = typeof item.password === 'string' && item.password.trim() ? item.password.trim() : '';
    const plainPwd = rawPwd || 'chikas123';
    const isObm = /obm/i.test(cleanUsername);
    const now = Date.now();
    await upsertUser({
      username: cleanUsername,
      normUsername: norm,
      fullName: typeof item.fullName === 'string' && item.fullName.trim() ? item.fullName.trim().slice(0, 80) : cleanUsername,
      passwordHash: hashUserPassword(plainPwd),
      plainPassword: plainPwd,
      gcashNumber: typeof item.gcashNumber === 'string' ? item.gcashNumber.trim().slice(0, 32) : '',
      balanceCredit: typeof item.balanceCredit === 'number' && Number.isFinite(item.balanceCredit) ? Math.max(0, Math.round(item.balanceCredit)) : 0,
      tokens: typeof item.tokens === 'number' && Number.isFinite(item.tokens) ? Math.max(0, Math.round(item.tokens)) : 0,
      profilePic: typeof item.profilePic === 'string' ? item.profilePic.trim().slice(0, 500) : '',
      isObm,
      // Strict policy: Migrated OBM users NEVER auto-approve; Admin must explicitly approve in Dashboard
      hasVipPass: isObm ? false : Boolean(item.hasVipPass),
      vipExpiresAt: !isObm && typeof item.vipExpiresAt === 'number' ? item.vipExpiresAt : undefined,
      lastDeviceName: deviceName,
      lastAppMode: appMode,
      clientIp,
      isAccountDisabled: isObm ? true : Boolean(item.isAccountDisabled),
      createdAt: now,
      lastSeenAt: now,
    });
    added += 1;
  }

  const all = await listAllUsers();
  return res.status(200).json({ ok: true, added, totalUsers: all.length });
}

export async function handlePresenceHeartbeat(req: ReqLike, res: ResLike) {
  const body = parseBody(req);
  const clientIp = getClientIp(req);
  const sessionId =
    typeof body.sessionId === 'string' && body.sessionId.trim()
      ? body.sessionId.trim().slice(0, 80)
      : `anon_${clientIp}`;
  const normUsername = normalizeUsernameKey(body.username);
  const isRegistered = Boolean(body.isRegistered && normUsername);
  const userRecord = isRegistered ? await getUserByNormUsername(normUsername) : null;
  const { deviceName, appMode } = parseServerDeviceInfo(req, body.deviceName, body.appMode);
  const now = Date.now();
  const displayUsername =
    userRecord?.username ||
    (typeof body.username === 'string' ? body.username.trim().replace(/^@/, '').slice(0, 48) : '');
  const isObm = Boolean(isRegistered && /obm/i.test(displayUsername));

  await upsertPresence({
    sessionId,
    username: isRegistered && displayUsername ? displayUsername : 'Guest Viewer',
    normUsername: isRegistered ? normUsername : '',
    fullName:
      userRecord?.fullName ||
      (typeof body.fullName === 'string' && body.fullName.trim() ? body.fullName.trim().slice(0, 80) : 'Guest'),
    isRegistered,
    isObm,
    deviceName,
    appMode,
    clientIp,
    lastSeenAt: now,
  });

  if (userRecord) {
    const deviceChanged =
      userRecord.lastDeviceName !== deviceName ||
      userRecord.lastAppMode !== appMode ||
      userRecord.clientIp !== clientIp ||
      now - userRecord.lastSeenAt > 30_000;
    if (deviceChanged) {
      await patchUserFields(userRecord.normUsername, {
        lastDeviceName: deviceName,
        lastAppMode: appMode,
        clientIp,
        lastSeenAt: now,
      });
    }
  }

  const switchState = await getObmSwitchState();
  const effectiveIsObm = userRecord
    ? Boolean(userRecord.isObm || /obm/i.test(userRecord.username || ''))
    : isObm;
  const userFound = Boolean(userRecord);
  const computedDisabled = userRecord ? Boolean(userRecord.isAccountDisabled) : effectiveIsObm;
  const computedObmApproved = userRecord
    ? (effectiveIsObm ? Boolean(userRecord.hasVipPass && !userRecord.isAccountDisabled) : true)
    : !effectiveIsObm;

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    ok: true,
    serverTime: now,
    obmModelsOnline: switchState.obmModelsOnline,
    userFound,
    isAccountDisabled: computedDisabled,
    isObmApproved: computedObmApproved,
  });
}

export async function handlePresenceOffline(req: ReqLike, res: ResLike) {
  const body = parseBody(req);
  const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim().slice(0, 80) : '';
  if (sessionId) {
    await deletePresence(sessionId);
  }
  return res.status(200).json({ ok: true });
}

export async function handleAdminListUsers(_req: ReqLike, res: ResLike) {
  const [activeSessions, registeredUsers] = await Promise.all([
    listActivePresence(),
    listAllUsers(),
  ]);

  const onlineUserSessionsMap = new Map<string, OnlinePresenceRecord>();
  let onlineGuestViewers = 0;
  for (const sess of activeSessions) {
    if (sess.isRegistered && sess.normUsername) {
      if (!onlineUserSessionsMap.has(sess.normUsername)) {
        onlineUserSessionsMap.set(sess.normUsername, sess);
      }
    } else {
      onlineGuestViewers += 1;
    }
  }

  const users = registeredUsers
    .map((u) => {
      const activeSess = onlineUserSessionsMap.get(u.normUsername);
      const adminUser = toAdminUser(u, Boolean(activeSess));
      if (activeSess) {
        adminUser.lastDeviceName = activeSess.deviceName;
        adminUser.lastAppMode = activeSess.appMode;
        adminUser.clientIp = activeSess.clientIp;
        adminUser.lastSeenAt = activeSess.lastSeenAt;
      }
      return adminUser;
    })
    .sort((a, b) => Number(b.isOnlineNow) - Number(a.isOnlineNow) || (b.lastSeenAt || 0) - (a.lastSeenAt || 0));

  let onlineObmUsers = 0;
  for (const sess of onlineUserSessionsMap.values()) {
    if (sess.isObm) onlineObmUsers += 1;
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    users,
    databaseMode: isSupabaseConfigured() ? 'supabase' : 'local',
    onlineSummary: {
      totalOnlineAll: activeSessions.length,
      onlineRegisteredUsers: onlineUserSessionsMap.size,
      onlineObmUsers,
      onlineGuestViewers,
      activeSessions,
    },
  });
}

export async function handleAdminDeleteUser(req: ReqLike, res: ResLike, rawUsername?: string) {
  const norm = normalizeUsernameKey(rawUsername ?? firstStr(req.query?.username) ?? req.params?.username);
  if (!norm) {
    return res.status(400).json({ error: 'Invalid username' });
  }
  const [deleted] = await Promise.all([
    deleteUserByNormUsername(norm),
    deletePresenceByNormUsername(norm),
  ]);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ ok: true, deleted, normUsername: norm });
}

export async function handleAdminUserStatus(req: ReqLike, res: ResLike, rawUsername?: string) {
  const norm = normalizeUsernameKey(rawUsername ?? firstStr(req.query?.username) ?? req.params?.username);
  if (!norm) {
    return res.status(400).json({ error: 'Invalid username' });
  }
  const body = parseBody(req);
  const user = await getUserByNormUsername(norm);
  if (!user) {
    return res.status(404).json({ error: 'User not found in system' });
  }
  const effectiveIsObm = Boolean(user.isObm || /obm/i.test(user.username || ''));
  const statusPatch: { isObm: boolean; hasVipPass?: boolean; isAccountDisabled?: boolean } = {
    isObm: effectiveIsObm,
  };
  if (typeof body.isObmApproved === 'boolean') {
    statusPatch.hasVipPass = body.isObmApproved;
    statusPatch.isAccountDisabled =
      typeof body.isAccountDisabled === 'boolean' ? body.isAccountDisabled : !body.isObmApproved;
  } else if (typeof body.isAccountDisabled === 'boolean') {
    statusPatch.isAccountDisabled = body.isAccountDisabled;
    if (effectiveIsObm) {
      statusPatch.hasVipPass = !body.isAccountDisabled;
    }
  }
  const saved = (await patchUserFields(norm, statusPatch)) || { ...user, ...statusPatch };
  const activeSessions = await listActivePresence();
  const isOnline = activeSessions.some((sess) => sess.normUsername === norm);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ ok: true, user: toAdminUser(saved, isOnline) });
}

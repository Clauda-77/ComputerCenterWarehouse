// // // import { randomUUID } from "node:crypto";
// // // import {
// // //   and,
// // //   count,
// // //   desc,
// // //   eq,
// // //   gt,
// // //   gte,
// // //   inArray,
// // //   like,
// // //   lt,
// // //   lte,
// // //   or,
// // //   sql,
// // // } from "drizzle-orm";
// // // import { drizzle } from "drizzle-orm/mysql2";
// // // import {
// // //   InsertUser,
// // //   adminAuditLogs,
// // //   financialEntries,
// // //   colleges,
// // //   inventoryBalances,
// // //   materials,
// // //   memoItems,
// // //   memos,
// // //   memoReconciliations,
// // //   parties,
// // //   stockMovements,
// // //   users,
// // //   userWarehouses,
// // //   warehouses,
// // // } from "../drizzle/schema";
// // // import {
// // //   MEMOS_PER_FOLDER,
// // //   memoPageCount,
// // //   memoSerialRangeFits,
// // //   memoSerialRangesOverlap,
// // //   nextAvailableMemoSerial,
// // // } from "../shared/memoSerial";
// // // import { ENV } from "./_core/env";
// // // import {
// // //   groupMaterialsByCode,
// // //   mergeInventoryRowsByMaterialCode,
// // // } from "./materialIdentity";
// // // import { hashLocalPassword, isValidUsername, normalizeUsername } from "./localAuth";
// // // import { assertRoleChangeAllowed } from "./userRoles";
// // // let _db: ReturnType<typeof drizzle> | null = null;
// // // export async function getDb() {
// // //   if (!_db && process.env.DATABASE_URL) {
// // //     try {
// // //       _db = drizzle(process.env.DATABASE_URL);
// // //     } catch (error) {
// // //       console.warn("[Database] Failed to connect:", error);
// // //       _db = null;
// // //     }
// // //   }
// // //   return _db;
// // // }

// // // export async function upsertUser(user: InsertUser): Promise<void> {
// // //   if (!user.openId) throw new Error("User openId is required for upsert");
// // //   const db = await getDb();
// // //   if (!db) return;

// // //   const [existing] = await db
// // //     .select({ id: users.id, name: users.name })
// // //     .from(users)
// // //     .where(eq(users.openId, user.openId))
// // //     .limit(1);
// // //   const incomingName = typeof user.name === "string" ? user.name.trim() : "";
// // //   const safeName = incomingName || existing?.name?.trim() || "";
// // //   if (!safeName) throw new Error("لا يمكن حفظ المستخدم لأن اسمه غير متوفر.");

// // //   const values: InsertUser = {
// // //     openId: user.openId,
// // //     name: safeName,
// // //     lastSignedIn: new Date(),
// // //   };
// // //   const updateSet: Record<string, unknown> = {
// // //     name: safeName,
// // //     lastSignedIn: new Date(),
// // //   };
// // //   for (const field of ["email", "loginMethod"] as const) {
// // //     if (user[field] !== undefined) {
// // //       values[field] = user[field] ?? null;
// // //       updateSet[field] = user[field] ?? null;
// // //     }
// // //   }
// // //   if (user.role !== undefined) {
// // //     values.role = user.role;
// // //     updateSet.role = user.role;
// // //   } else if (user.openId === ENV.ownerOpenId) {
// // //     values.role = "admin";
// // //     updateSet.role = "admin";
// // //   }

// // //   await db
// // //     .insert(users)
// // //     .values(values)
// // //     .onDuplicateKeyUpdate({ set: updateSet });
// // // }

// // // export async function getUserByOpenId(openId: string) {
// // //   const db = await getDb();
// // //   if (!db) return undefined;
// // //   const result = await db
// // //     .select({
// // //       id: users.id,
// // //       openId: users.openId,
// // //       name: users.name,
// // //       email: users.email,
// // //       username: users.username,
// // //       authVersion: users.authVersion,
// // //       loginMethod: users.loginMethod,
// // //       role: users.role,
// // //       createdAt: users.createdAt,
// // //       updatedAt: users.updatedAt,
// // //       lastSignedIn: users.lastSignedIn,
// // //     })
// // //     .from(users)
// // //     .where(eq(users.openId, openId))
// // //     .limit(1);
// // //   return result[0];
// // // }

// // // /** تحديث آخر دخول للمستخدم الموجود فقط؛ لا ينشئ سجلاً جديداً. */
// // // export async function touchUserLastSignedIn(openId: string) {
// // //   const db = await getDb();
// // //   if (!db) return;
// // //   await db
// // //     .update(users)
// // //     .set({ lastSignedIn: new Date() })
// // //     .where(eq(users.openId, openId));
// // // }

// // // export async function getUserById(id: number) {
// // //   const db = await getDb();
// // //   if (!db) return undefined;
// // //   const result = await db
// // //     .select({
// // //       id: users.id,
// // //       openId: users.openId,
// // //       name: users.name,
// // //       email: users.email,
// // //       username: users.username,
// // //       authVersion: users.authVersion,
// // //       loginMethod: users.loginMethod,
// // //       role: users.role,
// // //       createdAt: users.createdAt,
// // //       updatedAt: users.updatedAt,
// // //       lastSignedIn: users.lastSignedIn,
// // //     })
// // //     .from(users)
// // //     .where(eq(users.id, id))
// // //     .limit(1);
// // //   return result[0];
// // // }

// // // export async function getUserCredentialByUsername(username: string) {
// // //   const db = await getDb();
// // //   if (!db) return undefined;
// // //   const [result] = await db
// // //     .select({
// // //       id: users.id,
// // //       openId: users.openId,
// // //       name: users.name,
// // //       role: users.role,
// // //       username: users.username,
// // //       passwordHash: users.passwordHash,
// // //       authVersion: users.authVersion,
// // //     })
// // //     .from(users)
// // //     .where(eq(users.username, normalizeUsername(username)))
// // //     .limit(1);
// // //   return result;
// // // }

// // // export async function getWarehouseById(id: number) {
// // //   const db = await getDb();
// // //   if (!db) return undefined;
// // //   const result = await db
// // //     .select({
// // //       id: warehouses.id,
// // //       code: warehouses.code,
// // //       name: warehouses.name,
// // //       isActive: warehouses.isActive,
// // //     })
// // //     .from(warehouses)
// // //     .where(eq(warehouses.id, id))
// // //     .limit(1);
// // //   return result[0];
// // // }

// // // export async function listUsers() {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const userRows = await db
// // //     .select({
// // //       id: users.id,
// // //       name: users.name,
// // //       email: users.email,
// // //       username: users.username,
// // //       hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
// // //       loginMethod: users.loginMethod,
// // //       role: users.role,
// // //       createdAt: users.createdAt,
// // //       lastSignedIn: users.lastSignedIn,
// // //     })
// // //     .from(users)
// // //     .orderBy(desc(users.lastSignedIn), desc(users.id));
// // //   const assignments = await db
// // //     .select({
// // //       userId: userWarehouses.userId,
// // //       warehouseId: warehouses.id,
// // //       warehouseName: warehouses.name,
// // //       isActive: warehouses.isActive,
// // //     })
// // //     .from(userWarehouses)
// // //     .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
// // //     .orderBy(warehouses.name);
// // //   const byUser = new Map<number, typeof assignments>();
// // //   for (const assignment of assignments) {
// // //     const userAssignments = byUser.get(assignment.userId) ?? [];
// // //     userAssignments.push(assignment);
// // //     byUser.set(assignment.userId, userAssignments);
// // //   }
// // //   return userRows.map(row => {
// // //     const userAssignments = byUser.get(row.id) ?? [];
// // //     const lastAssignment = userAssignments[userAssignments.length - 1];
// // //     return {
// // //       ...row,
// // //       warehouseIds: userAssignments.map(assignment => assignment.warehouseId),
// // //       warehouseNames: userAssignments.map(assignment =>
// // //         assignment.isActive ? assignment.warehouseName : `${assignment.warehouseName} (غير نشط)`
// // //       ),
// // //       warehouseId: lastAssignment?.warehouseId ?? null,
// // //       warehouseName: userAssignments.map(assignment => assignment.warehouseName).join("، ") || null,
// // //     };
// // //   });
// // // }

// // // export async function listUserWarehouses(userId: number) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   return db
// // //     .select({
// // //       id: warehouses.id,
// // //       code: warehouses.code,
// // //       name: warehouses.name,
// // //       isActive: warehouses.isActive,
// // //     })
// // //     .from(userWarehouses)
// // //     .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
// // //     .where(and(eq(userWarehouses.userId, userId), eq(warehouses.isActive, true)))
// // //     .orderBy(warehouses.name);
// // // }

// // // export async function createLocalUser(input: {
// // //   name: string;
// // //   email?: string;
// // //   username: string;
// // //   password: string;
// // //   role: import("../drizzle/schema").WarehouseRole;
// // //   warehouseIds: number[];
// // //   actorId: number;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   if (!isValidUsername(input.username))
// // //     throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
// // //   const username = normalizeUsername(input.username);
// // //   const warehouseIds = Array.from(new Set(input.warehouseIds));
// // //   if (input.role !== "admin" && warehouseIds.length === 0)
// // //     throw new Error("يجب إسناد مستودع واحد على الأقل لهذا الدور.");
// // //   const assignedWarehouses = warehouseIds.length
// // //     ? await db
// // //       .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
// // //       .from(warehouses)
// // //       .where(inArray(warehouses.id, warehouseIds))
// // //     : [];
// // //   if (
// // //     assignedWarehouses.length !== warehouseIds.length ||
// // //     assignedWarehouses.some(warehouse => !warehouse.isActive)
// // //   ) {
// // //     throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
// // //   }
// // //   const normalizedEmail = input.email?.trim() || null;
// // //   if (normalizedEmail) {
// // //     const [existing] = await db
// // //       .select({ id: users.id })
// // //       .from(users)
// // //       .where(eq(users.email, normalizedEmail))
// // //       .limit(1);
// // //     if (existing) throw new Error("يوجد مستخدم بهذا البريد الإلكتروني.");
// // //   }
// // //   const [existingUsername] = await db
// // //     .select({ id: users.id })
// // //     .from(users)
// // //     .where(eq(users.username, username))
// // //     .limit(1);
// // //   if (existingUsername) throw new Error("اسم المستخدم مستخدم مسبقًا.");
// // //   const passwordHash = await hashLocalPassword(input.password);
// // //   return db.transaction(async tx => {
// // //     const result = await tx.insert(users).values({
// // //       openId: `local-${randomUUID()}`,
// // //       name: input.name.trim(),
// // //       email: normalizedEmail,
// // //       username,
// // //       passwordHash,
// // //       loginMethod: "local",
// // //       role: input.role,
// // //     });
// // //     const id = Number(result[0].insertId);
// // //     if (warehouseIds.length) {
// // //       await tx.insert(userWarehouses).values(
// // //         warehouseIds.map(warehouseId => ({
// // //           userId: id,
// // //           warehouseId,
// // //           assignedBy: input.actorId,
// // //           assignedAt: new Date(),
// // //         }))
// // //       );
// // //     }
// // //     await writeAdminAudit(tx, {
// // //       actorId: input.actorId,
// // //       action: "user_created",
// // //       entityType: "user",
// // //       entityId: id,
// // //       entityLabel: input.name.trim() || username,
// // //       details: `إضافة حساب محلي ${username} بالدور ${input.role} وإسناد المستودعات: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "جميع المستودعات (مدير)"}.`,
// // //     });
// // //     return { success: true as const, id };
// // //   });
// // // }

// // // export async function updateUserAccess(input: {
// // //   id: number;
// // //   username: string;
// // //   password?: string;
// // //   role: import("../drizzle/schema").WarehouseRole;
// // //   warehouseIds: number[];
// // //   actorId: number;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   if (!isValidUsername(input.username))
// // //     throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
// // //   const username = normalizeUsername(input.username);
// // //   const warehouseIds = Array.from(new Set(input.warehouseIds));
// // //   const [target] = await db
// // //     .select({
// // //       id: users.id,
// // //       openId: users.openId,
// // //       name: users.name,
// // //       role: users.role,
// // //       username: users.username,
// // //       loginMethod: users.loginMethod,
// // //       hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
// // //     })
// // //     .from(users)
// // //     .where(eq(users.id, input.id))
// // //     .limit(1);
// // //   if (!target) throw new Error("المستخدم غير موجود.");

// // //   const currentAssignments = await db
// // //     .select({ warehouseId: userWarehouses.warehouseId })
// // //     .from(userWarehouses)
// // //     .where(eq(userWarehouses.userId, input.id));
// // //   const currentIds = currentAssignments.map(row => row.warehouseId).sort((a, b) => a - b);
// // //   const nextIds = [...warehouseIds].sort((a, b) => a - b);
// // //   const assignmentsChanged =
// // //     currentIds.length !== nextIds.length ||
// // //     currentIds.some((warehouseId, index) => warehouseId !== nextIds[index]);

// // //   if (input.actorId === target.id) {
// // //     if (input.role !== target.role || assignmentsChanged) {
// // //       throw new Error("لا يمكنك تغيير دورك أو إسناداتك بنفسك؛ اطلب ذلك من مدير آخر.");
// // //     }
// // //   } else {
// // //     assertRoleChangeAllowed({
// // //       actorId: input.actorId,
// // //       targetId: target.id,
// // //       targetOpenId: target.openId,
// // //       ownerOpenId: ENV.ownerOpenId,
// // //       role: input.role,
// // //     });
// // //   }

// // //   const assignedWarehouses = warehouseIds.length
// // //     ? await db
// // //       .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
// // //       .from(warehouses)
// // //       .where(inArray(warehouses.id, warehouseIds))
// // //     : [];
// // //   if (
// // //     (assignmentsChanged && assignedWarehouses.length !== warehouseIds.length) ||
// // //     (assignmentsChanged && assignedWarehouses.some(warehouse => !warehouse.isActive))
// // //   ) {
// // //     throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
// // //   }
// // //   if (
// // //     input.role !== "admin" &&
// // //     (warehouseIds.length === 0 || !assignedWarehouses.some(warehouse => warehouse.isActive))
// // //   ) {
// // //     throw new Error("يجب إسناد مستودع نشط واحد على الأقل لهذا الدور.");
// // //   }
// // //   const [usernameOwner] = await db
// // //     .select({ id: users.id })
// // //     .from(users)
// // //     .where(eq(users.username, username))
// // //     .limit(1);
// // //   if (usernameOwner && usernameOwner.id !== target.id)
// // //     throw new Error("اسم المستخدم مستخدم مسبقًا.");

// // //   const passwordHash = input.password
// // //     ? await hashLocalPassword(input.password)
// // //     : undefined;
// // //   await db.transaction(async tx => {
// // //     await tx
// // //       .update(users)
// // //       .set({
// // //         username,
// // //         role: input.role,
// // //         loginMethod:
// // //           passwordHash || target.hasLocalPassword ? "local" : target.loginMethod,
// // //         ...(passwordHash
// // //           ? {
// // //             passwordHash,
// // //             authVersion: sql`${users.authVersion} + 1`,
// // //           }
// // //           : {}),
// // //       })
// // //       .where(eq(users.id, input.id));

// // //     if (assignmentsChanged) {
// // //       await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
// // //       if (warehouseIds.length) {
// // //         await tx.insert(userWarehouses).values(
// // //           warehouseIds.map(warehouseId => ({
// // //             userId: input.id,
// // //             warehouseId,
// // //             assignedBy: input.actorId,
// // //             assignedAt: new Date(),
// // //           }))
// // //         );
// // //       }
// // //     }

// // //     const details = [
// // //       `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
// // //       `المستودعات الجديدة: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "لا يوجد (مدير يرى الجميع)"}`,
// // //       passwordHash ? "تم تعيين/إعادة تعيين كلمة مرور محلية." : "لم تتغير كلمة المرور.",
// // //     ].join("؛ ");
// // //     await writeAdminAudit(tx, {
// // //       actorId: input.actorId,
// // //       action: "user_role_changed",
// // //       entityType: "user",
// // //       entityId: target.id,
// // //       entityLabel: target.name ?? username,
// // //       details,
// // //     });
// // //   });
// // //   return { success: true, passwordChanged: Boolean(passwordHash) } as const;
// // // }

// // // export async function updateUserRole(input: {
// // //   id: number;
// // //   role: import("../drizzle/schema").WarehouseRole;
// // //   actorId: number;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   const [target] = await db
// // //     .select({
// // //       id: users.id,
// // //       openId: users.openId,
// // //       name: users.name,
// // //       role: users.role,
// // //     })
// // //     .from(users)
// // //     .where(eq(users.id, input.id))
// // //     .limit(1);
// // //   if (!target) throw new Error("المستخدم غير موجود.");
// // //   assertRoleChangeAllowed({
// // //     actorId: input.actorId,
// // //     targetId: target.id,
// // //     targetOpenId: target.openId,
// // //     ownerOpenId: ENV.ownerOpenId,
// // //     role: input.role,
// // //   });
// // //   await db.transaction(async tx => {
// // //     await tx
// // //       .update(users)
// // //       .set({ role: input.role })
// // //       .where(eq(users.id, input.id));
// // //     await tx.insert(adminAuditLogs).values({
// // //       actorId: input.actorId,
// // //       action: "user_role_changed",
// // //       entityType: "user",
// // //       entityId: target.id,
// // //       entityLabel: target.name ?? `#${target.id}`,
// // //       details: `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
// // //     });
// // //   });
// // //   return { success: true } as const;
// // // }

// // // export async function updateUserWarehouse(input: {
// // //   id: number;
// // //   warehouseId: number;
// // //   actorId: number;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   const warehouse = await getWarehouseById(input.warehouseId);
// // //   if (!warehouse || !warehouse.isActive) {
// // //     throw new Error("المستودع المحدد غير موجود أو غير نشط.");
// // //   }
// // //   const [target] = await db
// // //     .select({ id: users.id, openId: users.openId, name: users.name })
// // //     .from(users)
// // //     .where(eq(users.id, input.id))
// // //     .limit(1);
// // //   if (!target) throw new Error("المستخدم غير موجود.");

// // //   await db.transaction(async tx => {
// // //     await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
// // //     await tx.insert(userWarehouses).values({
// // //       userId: input.id,
// // //       warehouseId: input.warehouseId,
// // //       assignedBy: input.actorId,
// // //       assignedAt: new Date(),
// // //     });
// // //     await tx.insert(adminAuditLogs).values({
// // //       actorId: input.actorId,
// // //       action: "user_role_changed",
// // //       entityType: "user",
// // //       entityId: target.id,
// // //       entityLabel: target.name ?? `#${target.id}`,
// // //       details: `تغيير المستودع المسند إلى: ${warehouse.name} (#${warehouse.id}).`,
// // //     });
// // //   });
// // //   return { success: true } as const;
// // // }

// // // export async function listAdminAuditLogs(limit = 200) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   return db
// // //     .select({
// // //       id: adminAuditLogs.id,
// // //       action: adminAuditLogs.action,
// // //       entityType: adminAuditLogs.entityType,
// // //       entityId: adminAuditLogs.entityId,
// // //       entityLabel: adminAuditLogs.entityLabel,
// // //       details: adminAuditLogs.details,
// // //       createdAt: adminAuditLogs.createdAt,
// // //       actorId: users.id,
// // //       actorName: users.name,
// // //     })
// // //     .from(adminAuditLogs)
// // //     .innerJoin(users, eq(adminAuditLogs.actorId, users.id))
// // //     .orderBy(desc(adminAuditLogs.createdAt), desc(adminAuditLogs.id))
// // //     .limit(limit);
// // // }

// // // type AdminAuditInput = {
// // //   actorId: number;
// // //   action: string;
// // //   entityType: string;
// // //   entityId: number;
// // //   entityLabel: string;
// // //   details: string;
// // // };
// // // async function writeAdminAudit(tx: any, input: AdminAuditInput) {
// // //   await tx.insert(adminAuditLogs).values(input);
// // // }

// // // export async function getWarehouseStatistics(
// // //   input: {
// // //     fromDate?: Date;
// // //     toDate?: Date;
// // //     allowedWarehouseIds?: number[] | null;
// // //   } = {}
// // // ) {
// // //   const allowedWarehouseIds = input.allowedWarehouseIds ?? null;
// // //   if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
// // //     return {
// // //       topRequested: [],
// // //       topConsumers: [],
// // //       peakMonths: [],
// // //       coordinationDamage: [],
// // //       criticalMaterials: [],
// // //     };
// // //   const db = await getDb();
// // //   if (!db)
// // //     return {
// // //       topRequested: [],
// // //       topConsumers: [],
// // //       peakMonths: [],
// // //       coordinationDamage: [],
// // //       criticalMaterials: [],
// // //     };
// // //   const dateConditions = [
// // //     ...(input.fromDate ? [gte(memos.memoDate, input.fromDate)] : []),
// // //     ...(input.toDate ? [lte(memos.memoDate, input.toDate)] : []),
// // //     ...(allowedWarehouseIds
// // //       ? [inArray(memos.warehouseId, allowedWarehouseIds)]
// // //       : []),
// // //   ];
// // //   const [outboundRows, inboundRows, balanceRows, movementRows] =
// // //     await Promise.all([
// // //       db
// // //         .select({
// // //           memoId: memos.id,
// // //           memoDate: memos.memoDate,
// // //           partyId: memos.partyId,
// // //           partyName: parties.name,
// // //           materialId: materials.id,
// // //           code: materials.code,
// // //           name: materials.name,
// // //           unit: materials.unit,
// // //           quantity: memoItems.quantity,
// // //           notes: memos.notes,
// // //         })
// // //         .from(memoItems)
// // //         .innerJoin(memos, eq(memoItems.memoId, memos.id))
// // //         .innerJoin(materials, eq(memoItems.materialId, materials.id))
// // //         .leftJoin(parties, eq(memos.partyId, parties.id))
// // //         .where(
// // //           and(
// // //             eq(memos.type, "outbound"),
// // //             eq(memos.status, "approved"),
// // //             ...dateConditions
// // //           )
// // //         )
// // //         .limit(50_000),
// // //       db
// // //         .select({
// // //           memoId: memos.id,
// // //           memoDate: memos.memoDate,
// // //           materialId: materials.id,
// // //           quantity: memoItems.quantity,
// // //         })
// // //         .from(memoItems)
// // //         .innerJoin(memos, eq(memoItems.memoId, memos.id))
// // //         .innerJoin(materials, eq(memoItems.materialId, materials.id))
// // //         .where(
// // //           and(
// // //             eq(memos.type, "inbound"),
// // //             eq(memos.status, "approved"),
// // //             ...dateConditions
// // //           )
// // //         )
// // //         .limit(100_000),
// // //       db
// // //         .select({
// // //           materialId: materials.id,
// // //           code: materials.code,
// // //           name: materials.name,
// // //           unit: materials.unit,
// // //           minimumStock: materials.minimumStock,
// // //           balance: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
// // //         })
// // //         .from(materials)
// // //         .leftJoin(
// // //           inventoryBalances,
// // //           allowedWarehouseIds
// // //             ? and(
// // //                 eq(inventoryBalances.materialId, materials.id),
// // //                 inArray(inventoryBalances.warehouseId, allowedWarehouseIds)
// // //               )
// // //             : eq(inventoryBalances.materialId, materials.id)
// // //         )
// // //         .where(eq(materials.isActive, true))
// // //         .groupBy(
// // //           materials.id,
// // //           materials.code,
// // //           materials.name,
// // //           materials.unit,
// // //           materials.minimumStock
// // //         ),
// // //       db
// // //         .select({ materialId: stockMovements.materialId })
// // //         .from(stockMovements)
// // //         .where(
// // //           allowedWarehouseIds
// // //             ? inArray(stockMovements.warehouseId, allowedWarehouseIds)
// // //             : undefined
// // //         )
// // //         .limit(100_000),
// // //     ]);
// // //   const isCoordinationOrDamage = (notes: string | null) =>
// // //     /تركيب|تنسيق|تلف|عطل|إتلاف/.test(notes ?? "");
// // //   const deliveryRows = outboundRows.filter(
// // //     row => !isCoordinationOrDamage(row.notes)
// // //   );
// // //   const aggregateMaterial = (rows: typeof outboundRows) => {
// // //     const map = new Map<
// // //       number,
// // //       {
// // //         materialId: number;
// // //         code: string;
// // //         name: string;
// // //         unit: string;
// // //         quantity: number;
// // //         memoCount: number;
// // //       }
// // //     >();
// // //     for (const row of rows) {
// // //       const current = map.get(row.materialId) ?? {
// // //         materialId: row.materialId,
// // //         code: row.code,
// // //         name: row.name,
// // //         unit: row.unit,
// // //         quantity: 0,
// // //         memoCount: 0,
// // //       };
// // //       current.quantity += Number(row.quantity ?? 0);
// // //       current.memoCount += 1;
// // //       map.set(row.materialId, current);
// // //     }
// // //     return Array.from(map.values()).sort(
// // //       (a, b) => b.quantity - a.quantity || b.memoCount - a.memoCount
// // //     );
// // //   };
// // //   const consumerMap = new Map<
// // //     number,
// // //     {
// // //       partyId: number | null;
// // //       name: string | null;
// // //       quantity: number;
// // //       memoIds: Set<number>;
// // //     }
// // //   >();
// // //   for (const row of deliveryRows) {
// // //     const key = row.partyId ?? 0;
// // //     const current = consumerMap.get(key) ?? {
// // //       partyId: row.partyId,
// // //       name: row.partyName,
// // //       quantity: 0,
// // //       memoIds: new Set<number>(),
// // //     };
// // //     current.quantity += Number(row.quantity ?? 0);
// // //     current.memoIds.add(row.memoId);
// // //     consumerMap.set(key, current);
// // //   }
// // //   const monthMap = new Map<
// // //     string,
// // //     { month: string; inbound: number; outbound: number; total: number }
// // //   >();
// // //   const addMonth = (
// // //     date: Date | string,
// // //     kind: "inbound" | "outbound",
// // //     quantity: number
// // //   ) => {
// // //     const d = new Date(date);
// // //     const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
// // //     const current = monthMap.get(month) ?? {
// // //       month,
// // //       inbound: 0,
// // //       outbound: 0,
// // //       total: 0,
// // //     };
// // //     current[kind] += quantity;
// // //     current.total += quantity;
// // //     monthMap.set(month, current);
// // //   };
// // //   for (const row of inboundRows)
// // //     addMonth(row.memoDate, "inbound", Number(row.quantity ?? 0));
// // //   for (const row of deliveryRows)
// // //     addMonth(row.memoDate, "outbound", Number(row.quantity ?? 0));
// // //   const movementMaterialIds = new Set(movementRows.map(row => row.materialId));
// // //   const periodMaterialIds = new Set([
// // //     ...outboundRows.map(row => row.materialId),
// // //     ...inboundRows.map(row => row.materialId),
// // //   ]);
// // //   const criticalMaterials = balanceRows
// // //     .map(row => ({
// // //       materialId: row.materialId,
// // //       code: row.code,
// // //       name: row.name,
// // //       balance: Number(row.balance ?? 0),
// // //       minimumStock: Number(row.minimumStock ?? 0),
// // //       isCritical: Number(row.balance ?? 0) <= Number(row.minimumStock ?? 0),
// // //       isStagnant: !movementMaterialIds.has(row.materialId),
// // //     }))
// // //     .filter(
// // //       row =>
// // //         ((!input.fromDate && !input.toDate) ||
// // //           periodMaterialIds.has(row.materialId)) &&
// // //         (row.isCritical || row.isStagnant) &&
// // //         row.balance > 0
// // //     )
// // //     .sort(
// // //       (a, b) =>
// // //         Number(b.isCritical) - Number(a.isCritical) || a.balance - b.balance
// // //     )
// // //     .slice(0, 20);
// // //   return {
// // //     topRequested: aggregateMaterial(deliveryRows).slice(0, 5),
// // //     topConsumers: Array.from(consumerMap.values())
// // //       .map(row => ({
// // //         partyId: row.partyId,
// // //         name: row.name,
// // //         quantity: row.quantity,
// // //         memoCount: row.memoIds.size,
// // //       }))
// // //       .sort((a, b) => b.quantity - a.quantity),
// // //     peakMonths: Array.from(monthMap.values())
// // //       .sort((a, b) => b.total - a.total)
// // //       .slice(0, 12),
// // //     coordinationDamage: aggregateMaterial(
// // //       outboundRows.filter(row => isCoordinationOrDamage(row.notes))
// // //     ).slice(0, 10),
// // //     criticalMaterials,
// // //   };
// // // }

// // // export async function getDeliveredQuantityStatistics(
// // //   input: {
// // //     partyId?: number;
// // //     materialId?: number;
// // //     fromDate?: Date;
// // //     toDate?: Date;
// // //     allowedWarehouseIds?: number[] | null;
// // //   } = {}
// // // ) {
// // //   if (input.allowedWarehouseIds && input.allowedWarehouseIds.length === 0)
// // //     return { quantity: 0, memoCount: 0, itemCount: 0 };
// // //   const db = await getDb();
// // //   if (!db) return { quantity: 0, memoCount: 0, itemCount: 0 };
// // //   const conditions = [eq(memos.type, "outbound"), eq(memos.status, "approved")];
// // //   if (input.partyId) conditions.push(eq(memos.partyId, input.partyId));
// // //   if (input.materialId)
// // //     conditions.push(eq(memoItems.materialId, input.materialId));
// // //   if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
// // //   if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
// // //   if (input.allowedWarehouseIds)
// // //     conditions.push(inArray(memos.warehouseId, input.allowedWarehouseIds));
// // //   const rows = await db
// // //     .select({ memoId: memos.id, quantity: memoItems.quantity })
// // //     .from(memoItems)
// // //     .innerJoin(memos, eq(memoItems.memoId, memos.id))
// // //     .where(and(...conditions))
// // //     .limit(50_000);
// // //   return {
// // //     quantity: rows.reduce((total, row) => total + Number(row.quantity ?? 0), 0),
// // //     memoCount: new Set(rows.map(row => row.memoId)).size,
// // //     itemCount: rows.length,
// // //   };
// // // }
// // // export async function getWarehouseDashboard(
// // //   allowedWarehouseIds?: number[] | null
// // // ) {
// // //   const scoped = allowedWarehouseIds ?? null;
// // //   const db = await getDb();
// // //   if (!db) {
// // //     return {
// // //       available: false,
// // //       materialCount: 0,
// // //       balanceCount: 0,
// // //       lowStockCount: 0,
// // //       latestMemos: [],
// // //       lowStock: [],
// // //     };
// // //   }

// // //   const [
// // //     materialTotal,
// // //     warehouseTotal,
// // //     balanceTotal,
// // //     memoTotal,
// // //     lowStockTotal,
// // //     latestMemos,
// // //     lowStock,
// // //     mostUsedMaterials,
// // //   ] = await Promise.all([
// // //     db.select({ value: count() }).from(materials),
// // //     scoped
// // //       ? db
// // //           .select({ value: count() })
// // //           .from(warehouses)
// // //           .where(inArray(warehouses.id, scoped))
// // //       : db.select({ value: count() }).from(warehouses),
// // //     scoped
// // //       ? db
// // //           .select({ value: count() })
// // //           .from(inventoryBalances)
// // //           .where(inArray(inventoryBalances.warehouseId, scoped))
// // //       : db.select({ value: count() }).from(inventoryBalances),
// // //     scoped
// // //       ? db
// // //           .select({ value: count() })
// // //           .from(memos)
// // //           .where(inArray(memos.warehouseId, scoped))
// // //       : db.select({ value: count() }).from(memos),
// // //     db
// // //       .select({ value: count() })
// // //       .from(materials)
// // //       .innerJoin(
// // //         inventoryBalances,
// // //         eq(inventoryBalances.materialId, materials.id)
// // //       )
// // //       .where(
// // //         scoped
// // //           ? and(
// // //               lt(inventoryBalances.onHandQuantity, materials.minimumStock),
// // //               inArray(inventoryBalances.warehouseId, scoped)
// // //             )
// // //           : lt(inventoryBalances.onHandQuantity, materials.minimumStock)
// // //       ),
// // //     db
// // //       .select({
// // //         id: memos.id,
// // //         memoNumber: memos.memoNumber,
// // //         sourceMemoNumber: memos.sourceMemoNumber,
// // //         type: memos.type,
// // //         status: memos.status,
// // //         memoDate: memos.memoDate,
// // //         partyName: parties.name,
// // //       })
// // //       .from(memos)
// // //       .leftJoin(parties, eq(memos.partyId, parties.id))
// // //       .where(scoped ? inArray(memos.warehouseId, scoped) : undefined)
// // //       .orderBy(desc(memos.memoDate))
// // //       .limit(6),
// // //     db
// // //       .select({
// // //         id: materials.id,
// // //         code: materials.code,
// // //         name: materials.name,
// // //         unit: materials.unit,
// // //         balance: inventoryBalances.onHandQuantity,
// // //         minimumStock: materials.minimumStock,
// // //       })
// // //       .from(inventoryBalances)
// // //       .innerJoin(materials, eq(inventoryBalances.materialId, materials.id))
// // //       .where(
// // //         and(
// // //           eq(materials.isActive, true),
// // //           lt(inventoryBalances.onHandQuantity, materials.minimumStock),
// // //           ...(scoped
// // //             ? [inArray(inventoryBalances.warehouseId, scoped)]
// // //             : [])
// // //         )
// // //       )
// // //       .limit(8),
// // //     db
// // //       .select({
// // //         id: materials.id,
// // //         code: materials.code,
// // //         name: materials.name,
// // //         unit: materials.unit,
// // //         usageQuantity: sql<string>`coalesce(sum(${stockMovements.quantityOut}), 0)`,
// // //         movementCount: count(stockMovements.id),
// // //       })
// // //       .from(stockMovements)
// // //       .innerJoin(materials, eq(stockMovements.materialId, materials.id))
// // //       .where(
// // //         and(
// // //           eq(materials.isActive, true),
// // //           gt(stockMovements.quantityOut, "0"),
// // //           ...(scoped ? [inArray(stockMovements.warehouseId, scoped)] : [])
// // //         )
// // //       )
// // //       .groupBy(materials.id, materials.code, materials.name, materials.unit)
// // //       .orderBy(
// // //         desc(sql`sum(${stockMovements.quantityOut})`),
// // //         desc(count(stockMovements.id))
// // //       )
// // //       .limit(8),
// // //   ]);

// // //   return {
// // //     available: true,
// // //     materialCount: materialTotal[0]?.value ?? 0,
// // //     warehouseCount: warehouseTotal[0]?.value ?? 0,
// // //     balanceCount: balanceTotal[0]?.value ?? 0,
// // //     memoCount: memoTotal[0]?.value ?? 0,
// // //     lowStockCount: lowStockTotal[0]?.value ?? 0,
// // //     latestMemos,
// // //     lowStock,
// // //     mostUsedMaterials,
// // //   };
// // // }

// // // export async function listMaterials(
// // //   search = "",
// // //   limit = 60,
// // //   warehouseId?: number,
// // //   allowedWarehouseIds?: number[] | null
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const columns = {
// // //     id: materials.id,
// // //     code: materials.code,
// // //     name: materials.name,
// // //     description: materials.description,
// // //     unit: materials.unit,
// // //     barcode: materials.barcode,
// // //     minimumStock: materials.minimumStock,
// // //     isActive: materials.isActive,
// // //   };
// // //   const query = search.trim();
// // //   const materialRows = query
// // //     ? await db
// // //       .select(columns)
// // //       .from(materials)
// // //       .where(
// // //         or(
// // //           like(materials.code, `%${query}%`),
// // //           like(materials.name, `%${query}%`),
// // //           like(materials.barcode, `%${query}%`)
// // //         )
// // //       )
// // //       .limit(limit)
// // //     : await db.select(columns).from(materials).limit(limit);
// // //   if (!materialRows.length) return [];

// // //   const balanceRows = await db
// // //     .select({
// // //       materialId: inventoryBalances.materialId,
// // //       onHandQuantity: inventoryBalances.onHandQuantity,
// // //     })
// // //     .from(inventoryBalances)
// // //     .where(and(
// // //       inArray(
// // //         inventoryBalances.materialId,
// // //         materialRows.map(row => row.id)
// // //       ),
// // //       ...(warehouseId
// // //         ? [eq(inventoryBalances.warehouseId, warehouseId)]
// // //         : allowedWarehouseIds
// // //           ? [inArray(inventoryBalances.warehouseId, allowedWarehouseIds)]
// // //           : [])
// // //     ));
// // //   const currentQuantities = new Map<number, number>();
// // //   for (const balance of balanceRows) {
// // //     currentQuantities.set(
// // //       balance.materialId,
// // //       (currentQuantities.get(balance.materialId) ?? 0) +
// // //       Number(balance.onHandQuantity ?? 0)
// // //     );
// // //   }
// // //   return materialRows.map(material => ({
// // //     ...material,
// // //     currentQuantity: String(currentQuantities.get(material.id) ?? 0),
// // //   }));
// // // }

// // // export async function listMaterialsPage(search = "", page = 1, pageSize = 20) {
// // //   const db = await getDb();
// // //   const safePage = Math.max(1, Math.floor(page));
// // //   const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
// // //   if (!db) return { items: [], total: 0, page: safePage, pageSize: safePageSize, totalPages: 0 };

// // //   const columns = {
// // //     id: materials.id,
// // //     code: materials.code,
// // //     name: materials.name,
// // //     description: materials.description,
// // //     unit: materials.unit,
// // //     barcode: materials.barcode,
// // //     minimumStock: materials.minimumStock,
// // //     isActive: materials.isActive,
// // //   };
// // //   const query = search.trim().toLocaleLowerCase("en-US");
// // //   const materialRows = await db
// // //     .select(columns)
// // //     .from(materials)
// // //     .orderBy(materials.id);
// // //   const materialMatchesSearch = (material: (typeof materialRows)[number]) =>
// // //     [material.code, material.name, material.barcode].some(value =>
// // //       String(value ?? "")
// // //         .toLocaleLowerCase("en-US")
// // //         .includes(query)
// // //     );
// // //   const materialGroups = groupMaterialsByCode(materialRows).filter(
// // //     group => !query || group.rows.some(materialMatchesSearch)
// // //   );
// // //   const total = materialGroups.length;
// // //   const totalPages = Math.ceil(total / safePageSize);
// // //   const pageGroups = materialGroups.slice(
// // //     (safePage - 1) * safePageSize,
// // //     safePage * safePageSize
// // //   );
// // //   if (!pageGroups.length)
// // //     return { items: [], total, page: safePage, pageSize: safePageSize, totalPages };

// // //   const pageMaterialIds = pageGroups.flatMap(group =>
// // //     group.rows.map(row => row.id)
// // //   );
// // //   const balanceRows = await db
// // //     .select({
// // //       materialId: inventoryBalances.materialId,
// // //       onHandQuantity: inventoryBalances.onHandQuantity,
// // //     })
// // //     .from(inventoryBalances)
// // //     .where(inArray(inventoryBalances.materialId, pageMaterialIds));
// // //   const currentQuantities = new Map<number, number>();
// // //   for (const balance of balanceRows) {
// // //     currentQuantities.set(
// // //       balance.materialId,
// // //       (currentQuantities.get(balance.materialId) ?? 0) +
// // //       Number(balance.onHandQuantity ?? 0)
// // //     );
// // //   }

// // //   return {
// // //     items: pageGroups.map(group => {
// // //       const displayMaterial =
// // //         query && !materialMatchesSearch(group.canonical)
// // //           ? (group.rows.find(materialMatchesSearch) ?? group.canonical)
// // //           : group.canonical;
// // //       return {
// // //         ...displayMaterial,
// // //         currentQuantity: String(
// // //           group.rows.reduce(
// // //             (totalQuantity, material) =>
// // //               totalQuantity + (currentQuantities.get(material.id) ?? 0),
// // //             0
// // //           )
// // //         ),
// // //       };
// // //     }),
// // //     total,
// // //     page: safePage,
// // //     pageSize: safePageSize,
// // //     totalPages,
// // //   };
// // // }

// // // export async function createMaterial(
// // //   input: {
// // //     code: string;
// // //     name: string;
// // //     description?: string;
// // //     unit: string;
// // //     barcode?: string;
// // //     minimumStock: number;
// // //   },
// // //   actorId: number
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const result = await tx.insert(materials).values({
// // //       code: input.code.trim(),
// // //       name: input.name.trim(),
// // //       description: input.description?.trim() || null,
// // //       unit: input.unit.trim(),
// // //       barcode: input.barcode?.trim() || null,
// // //       minimumStock: String(input.minimumStock),
// // //       isActive: true,
// // //     });
// // //     const id = Number(result[0].insertId);
// // //     if (!Number.isInteger(id) || id <= 0) {
// // //       throw new Error(
// // //         "تعذر إنشاء المادة بمعرّف صحيح. تحقق من أن materials.id هو PRIMARY KEY وAUTO_INCREMENT، ثم أعد المحاولة."
// // //       );
// // //     }
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "material_created",
// // //       entityType: "material",
// // //       entityId: id,
// // //       entityLabel: input.name.trim(),
// // //       details: `إضافة مادة جديدة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
// // //     });
// // //     return { success: true as const, id };
// // //   });
// // // }

// // // export async function updateMaterial(
// // //   id: number,
// // //   input: {
// // //     code: string;
// // //     name: string;
// // //     description?: string;
// // //     unit: string;
// // //     barcode?: string;
// // //     minimumStock: number;
// // //   },
// // //   actorId: number
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     await tx
// // //       .update(materials)
// // //       .set({
// // //         code: input.code.trim(),
// // //         name: input.name.trim(),
// // //         description: input.description?.trim() || null,
// // //         unit: input.unit.trim(),
// // //         barcode: input.barcode?.trim() || null,
// // //         minimumStock: String(input.minimumStock),
// // //       })
// // //       .where(eq(materials.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "material_updated",
// // //       entityType: "material",
// // //       entityId: id,
// // //       entityLabel: input.name.trim(),
// // //       details: `تعديل بيانات المادة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function deactivateMaterial(id: number, actorId: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const [material] = await tx
// // //       .select({ id: materials.id, name: materials.name, code: materials.code })
// // //       .from(materials)
// // //       .where(eq(materials.id, id))
// // //       .limit(1);
// // //     if (!material) throw new Error("المادة غير موجودة.");
// // //     await tx
// // //       .update(materials)
// // //       .set({ isActive: false })
// // //       .where(eq(materials.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "material_deactivated",
// // //       entityType: "material",
// // //       entityId: id,
// // //       entityLabel: material.name,
// // //       details: `تعطيل المادة ذات الرمز ${material.code} دون حذف سجلها أو حركاتها التاريخية.`,
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function deleteMaterial(id: number, deletedBy: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const [material] = await tx
// // //       .select({ id: materials.id, name: materials.name, code: materials.code })
// // //       .from(materials)
// // //       .where(eq(materials.id, id))
// // //       .limit(1);
// // //     if (!material) throw new Error("المادة غير موجودة.");
// // //     const [memoItem] = await tx
// // //       .select({ id: memoItems.id })
// // //       .from(memoItems)
// // //       .where(eq(memoItems.materialId, id))
// // //       .limit(1);
// // //     if (memoItem)
// // //       throw new Error(
// // //         `لا يمكن حذف المادة «${material.name}» نهائيًا لأنها ما تزال مستخدمة في مذكرة موجودة. احذف تلك المذكرة أولًا أو أزل المادة منها، أو عطّل المادة بدل حذفها.`
// // //       );
// // //     const [movement] = await tx
// // //       .select({ id: stockMovements.id })
// // //       .from(stockMovements)
// // //       .where(eq(stockMovements.materialId, id))
// // //       .limit(1);
// // //     if (movement)
// // //       throw new Error(
// // //         `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها حركة مخزون تاريخية مسجلة، وتبقى محمية للحفاظ على سلامة السجل. يمكن تعطيلها بدل حذفها.`
// // //       );
// // //     // أرصدة صفرية متبقية من مذكرات محذوفة لا تمنع الحذف: تُنظَّف مع المادة.
// // //     // أي رصيد غير صفري (افتتاحي/حالي/محجوز) يبقى مانعًا.
// // //     const balances = await tx
// // //       .select()
// // //       .from(inventoryBalances)
// // //       .where(eq(inventoryBalances.materialId, id))
// // //       .for("update");
// // //     const nonzero = balances.some(
// // //       b =>
// // //         Number(b.openingQuantity ?? 0) !== 0 ||
// // //         Number(b.onHandQuantity ?? 0) !== 0 ||
// // //         Number(b.reservedQuantity ?? 0) !== 0
// // //     );
// // //     if (nonzero)
// // //       throw new Error(
// // //         `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها رصيدًا غير صفري في المخزون. صفّر الرصيد أولًا أو عطّل المادة بدل حذفها.`
// // //       );
// // //     if (balances.length > 0)
// // //       await tx
// // //         .delete(inventoryBalances)
// // //         .where(eq(inventoryBalances.materialId, id));
// // //     await tx.delete(materials).where(eq(materials.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId: deletedBy,
// // //       action: "material_deleted",
// // //       entityType: "material",
// // //       entityId: id,
// // //       entityLabel: material.name,
// // //       details: `حذف نهائي لمادة غير مرتبطة: الرمز ${material.code}، مع تنظيف ${balances.length} رصيد صفري متبقٍ.`,
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function getEntitiesOverview() {
// // //   const db = await getDb();
// // //   if (!db) return { warehouses: [], parties: [] };
// // //   const [warehouseRows, partyRows] = await Promise.all([
// // //     db
// // //       .select({
// // //         id: warehouses.id,
// // //         code: warehouses.code,
// // //         name: warehouses.name,
// // //         kind: warehouses.kind,
// // //         isActive: warehouses.isActive,
// // //       })
// // //       .from(warehouses)
// // //       .limit(80),
// // //     db
// // //       .select({
// // //         id: parties.id,
// // //         legacyNumber: parties.legacyNumber,
// // //         name: parties.name,
// // //         type: parties.type,
// // //         phone: parties.phone,
// // //         isActive: parties.isActive,
// // //       })
// // //       .from(parties)
// // //       .limit(80),
// // //   ]);
// // //   return { warehouses: warehouseRows, parties: partyRows };
// // // }

// // // export async function listWarehouses(search = "", limit = 200) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const columns = {
// // //     id: warehouses.id,
// // //     code: warehouses.code,
// // //     name: warehouses.name,
// // //     kind: warehouses.kind,
// // //     notes: warehouses.notes,
// // //     isActive: warehouses.isActive,
// // //   };
// // //   const term = search.trim();
// // //   return term
// // //     ? db
// // //       .select(columns)
// // //       .from(warehouses)
// // //       .where(
// // //         or(
// // //           like(warehouses.code, `%${term}%`),
// // //           like(warehouses.name, `%${term}%`)
// // //         )
// // //       )
// // //       .limit(limit)
// // //     : db.select(columns).from(warehouses).limit(limit);
// // // }

// // // export async function listParties(search = "", limit = 200) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const columns = {
// // //     id: parties.id,
// // //     legacyNumber: parties.legacyNumber,
// // //     name: parties.name,
// // //     type: parties.type,
// // //     phone: parties.phone,
// // //     address: parties.address,
// // //     isActive: parties.isActive,
// // //   };
// // //   const term = search.trim();
// // //   return term
// // //     ? db
// // //       .select(columns)
// // //       .from(parties)
// // //       .where(
// // //         or(
// // //           like(parties.name, `%${term}%`),
// // //           like(parties.legacyNumber, `%${term}%`),
// // //           like(parties.phone, `%${term}%`)
// // //         )
// // //       )
// // //       .limit(limit)
// // //     : db.select(columns).from(parties).limit(limit);
// // // }

// // // export async function createWarehouse(
// // //   input: {
// // //     code: string;
// // //     name: string;
// // //     // kind: "central" | "branch" | "storage";
// // //     kind: "central" | "branch" | "storage" | null;
// // //     notes?: string;
// // //   },
// // //   actorId: number
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const result = await tx.insert(warehouses).values({
// // //       code: input.code.trim(),
// // //       name: input.name.trim(),
// // //       kind: input.kind,
// // //       notes: input.notes?.trim() || null,
// // //       isActive: true,
// // //     });
// // //     const id = Number(result[0].insertId);
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "warehouse_created",
// // //       entityType: "warehouse",
// // //       entityId: id,
// // //       entityLabel: input.name.trim(),
// // //       details: `إضافة مستودع جديد: الرمز ${input.code.trim()}؛النوع  ${input.kind ?? "غير محدد"}`,
// // //     });
// // //     return { success: true as const, id };
// // //   });
// // // }

// // // export async function updateWarehouse(
// // //   id: number,
// // //   input: {
// // //     code: string;
// // //     name: string;
// // //     // kind: "central" | "branch" | "storage";
// // //     kind: "central" | "branch" | "storage" | null;
// // //     notes?: string;
// // //   },
// // //   actorId: number
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     await tx
// // //       .update(warehouses)
// // //       .set({
// // //         code: input.code.trim(),
// // //         name: input.name.trim(),
// // //         kind: input.kind,
// // //         notes: input.notes?.trim() || null,
// // //       })
// // //       .where(eq(warehouses.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "warehouse_updated",
// // //       entityType: "warehouse",
// // //       entityId: id,
// // //       entityLabel: input.name.trim(),
// // //       details: `تعديل المستودع: الرمز ${input.code.trim()}؛النوع ${input.kind ?? "غير محدد"}.`,
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function deactivateWarehouse(id: number, actorId: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const [warehouse] = await tx
// // //       .select({ name: warehouses.name, code: warehouses.code })
// // //       .from(warehouses)
// // //       .where(eq(warehouses.id, id))
// // //       .limit(1);
// // //     if (!warehouse) throw new Error("المستودع غير موجود.");
// // //     await tx
// // //       .update(warehouses)
// // //       .set({ isActive: false })
// // //       .where(eq(warehouses.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "warehouse_deactivated",
// // //       entityType: "warehouse",
// // //       entityId: id,
// // //       entityLabel: warehouse.name,
// // //       details: `تعطيل المستودع ذي الرمز ${warehouse.code} دون حذف سجلاته.`,
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function deleteWarehouse(id: number, deletedBy: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const [warehouse] = await tx
// // //       .select({
// // //         id: warehouses.id,
// // //         code: warehouses.code,
// // //         name: warehouses.name,
// // //       })
// // //       .from(warehouses)
// // //       .where(eq(warehouses.id, id))
// // //       .limit(1);
// // //     if (!warehouse) throw new Error("المستودع غير موجود.");
// // //     const [memo] = await tx
// // //       .select({ id: memos.id })
// // //       .from(memos)
// // //       .where(eq(memos.warehouseId, id))
// // //       .limit(1);
// // //     const [balance] = await tx
// // //       .select({ id: inventoryBalances.id })
// // //       .from(inventoryBalances)
// // //       .where(eq(inventoryBalances.warehouseId, id))
// // //       .limit(1);
// // //     const [movement] = await tx
// // //       .select({ id: stockMovements.id })
// // //       .from(stockMovements)
// // //       .where(eq(stockMovements.warehouseId, id))
// // //       .limit(1);
// // //     if (memo || balance || movement)
// // //       throw new Error(
// // //         "لا يمكن حذف هذا المستودع نهائيًا لأنه مرتبط بمذكرة أو رصيد أو حركة مخزون تاريخية."
// // //       );
// // //     await tx.delete(warehouses).where(eq(warehouses.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId: deletedBy,
// // //       action: "warehouse_deleted",
// // //       entityType: "warehouse",
// // //       entityId: id,
// // //       entityLabel: warehouse.name,
// // //       details: `حذف نهائي لمستودع غير مرتبط: الرمز ${warehouse.code}.`,
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function createParty(
// // //   input: {
// // //     legacyNumber?: string;
// // //     name: string;
// // //     type: "supplier" | "recipient" | "both" | "internal";
// // //     phone?: string;
// // //     address?: string;
// // //   },
// // //   actorId: number
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const result = await tx.insert(parties).values({
// // //       legacyNumber: input.legacyNumber?.trim() || null,
// // //       name: input.name.trim(),
// // //       type: input.type,
// // //       phone: input.phone?.trim() || null,
// // //       address: input.address?.trim() || null,
// // //       isActive: true,
// // //     });
// // //     const id = Number(result[0].insertId);
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "party_created",
// // //       entityType: "party",
// // //       entityId: id,
// // //       entityLabel: input.name.trim(),
// // //       details: `إضافة جهة جديدة من نوع ${input.type}.`,
// // //     });
// // //     return { success: true as const, id };
// // //   });
// // // }

// // // export async function updateParty(
// // //   id: number,
// // //   input: {
// // //     legacyNumber?: string;
// // //     name: string;
// // //     type: "supplier" | "recipient" | "both" | "internal";
// // //     phone?: string;
// // //     address?: string;
// // //   },
// // //   actorId: number
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     await tx
// // //       .update(parties)
// // //       .set({
// // //         legacyNumber: input.legacyNumber?.trim() || null,
// // //         name: input.name.trim(),
// // //         type: input.type,
// // //         phone: input.phone?.trim() || null,
// // //         address: input.address?.trim() || null,
// // //       })
// // //       .where(eq(parties.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "party_updated",
// // //       entityType: "party",
// // //       entityId: id,
// // //       entityLabel: input.name.trim(),
// // //       details: `تعديل جهة من نوع ${input.type}.`,
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function listColleges(search = "", limit = 200) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const term = search.trim();
// // //   const columns = {
// // //     id: colleges.id,
// // //     code: colleges.code,
// // //     name: colleges.name,
// // //     notes: colleges.notes,
// // //     isActive: colleges.isActive,
// // //   };
// // //   return term
// // //     ? db
// // //       .select(columns)
// // //       .from(colleges)
// // //       .where(
// // //         or(like(colleges.name, `%${term}%`), like(colleges.code, `%${term}%`))
// // //       )
// // //       .limit(limit)
// // //     : db.select(columns).from(colleges).limit(limit);
// // // }

// // // export async function createCollege(
// // //   input: { code?: string; name: string; notes?: string },
// // //   actorId: number
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const result = await tx.insert(colleges).values({
// // //       code: input.code?.trim() || null,
// // //       name: input.name.trim(),
// // //       notes: input.notes?.trim() || null,
// // //       isActive: true,
// // //     });
// // //     const id = Number(result[0].insertId);
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "college_created",
// // //       entityType: "college",
// // //       entityId: id,
// // //       entityLabel: input.name.trim(),
// // //       details: `إضافة كلية جديدة: الرمز ${input.code?.trim() || "غير محدد"}.`,
// // //     });
// // //     return { success: true as const, id };
// // //   });
// // // }

// // // export async function updateCollege(
// // //   id: number,
// // //   input: { code?: string; name: string; notes?: string },
// // //   actorId: number
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     await tx
// // //       .update(colleges)
// // //       .set({
// // //         code: input.code?.trim() || null,
// // //         name: input.name.trim(),
// // //         notes: input.notes?.trim() || null,
// // //       })
// // //       .where(eq(colleges.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "college_updated",
// // //       entityType: "college",
// // //       entityId: id,
// // //       entityLabel: input.name.trim(),
// // //       details: `تعديل كلية: الرمز ${input.code?.trim() || "غير محدد"}.`,
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function deactivateCollege(id: number, actorId: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const [college] = await tx
// // //       .select({ name: colleges.name, code: colleges.code })
// // //       .from(colleges)
// // //       .where(eq(colleges.id, id))
// // //       .limit(1);
// // //     if (!college) throw new Error("الكلية غير موجودة.");
// // //     await tx
// // //       .update(colleges)
// // //       .set({ isActive: false })
// // //       .where(eq(colleges.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "college_deactivated",
// // //       entityType: "college",
// // //       entityId: id,
// // //       entityLabel: college.name,
// // //       details: `تعطيل كلية: الرمز ${college.code || "غير محدد"}.`,
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function deactivateParty(id: number, actorId: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const [party] = await tx
// // //       .select({ name: parties.name })
// // //       .from(parties)
// // //       .where(eq(parties.id, id))
// // //       .limit(1);
// // //     if (!party) throw new Error("الجهة غير موجودة.");
// // //     await tx.update(parties).set({ isActive: false }).where(eq(parties.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId,
// // //       action: "party_deactivated",
// // //       entityType: "party",
// // //       entityId: id,
// // //       entityLabel: party.name,
// // //       details: "تعطيل الجهة دون حذف مذكراتها أو سجلاتها التاريخية.",
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // type MemoClassification = "purchase" | "adjustment" | "transfer" | "return";

// // // const legacyMemoClassification = (
// // //   type: "inbound" | "outbound",
// // //   notes?: string | null
// // // ): MemoClassification => {
// // //   const value = notes ?? "";
// // //   const marker = value.match(/__memo_classification:(purchase|adjustment|transfer|return)__/i);
// // //   if (marker) return marker[1].toLowerCase() as MemoClassification;
// // //   if (type === "outbound")
// // //     return /تركيب|تنسيق|تحويل/.test(value) ? "transfer" : "adjustment";
// // //   return /إدخال مواد قديمة|إرجاع|مرتجع/.test(value) ? "return" : "purchase";
// // // };

// // // export async function listMemos(type: "inbound" | "outbound", limit = 60) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const rows = await db
// // //     .select({
// // //       id: memos.id,
// // //       memoNumber: memos.memoNumber,
// // //       sourceMemoNumber: memos.sourceMemoNumber,
// // //       type: memos.type,
// // //       notes: memos.notes,
// // //       status: memos.status,
// // //       memoDate: memos.memoDate,
// // //       // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) في قائمة المذكرات.
// // //       createdAt: memos.createdAt,
// // //       folderNumber: memos.folderNumber,
// // //       orderNumber: memos.orderNumber,
// // //       invoiceNumber: memos.invoiceNumber,
// // //       referenceNumber: memos.referenceNumber,
// // //       warehouseId: memos.warehouseId,
// // //       partyName: parties.name,
// // //       partyType: parties.type,
// // //       warehouseName: warehouses.name,
// // //     })
// // //     .from(memos)
// // //     .leftJoin(parties, eq(memos.partyId, parties.id))
// // //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// // //     .where(eq(memos.type, type))
// // //     .orderBy(desc(memos.memoDate))
// // //     .limit(limit);
// // //   return rows.map(row => ({
// // //     ...row,
// // //     classification: legacyMemoClassification(row.type, row.notes),
// // //   }));
// // // }

// // // export async function createFinancialEntry(input: {
// // //   entryNumber: string;
// // //   entryDate: Date;
// // //   warehouseId: number;
// // //   invoiceNumber?: string;
// // //   referenceNumber?: string;
// // //   amount: number;
// // //   currency?: string;
// // //   description?: string;
// // //   source?: "manual" | "excel" | "legacy";
// // //   createdBy: number;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const result = await tx.insert(financialEntries).values({
// // //       entryNumber: input.entryNumber.trim(),
// // //       entryDate: input.entryDate,
// // //       warehouseId: input.warehouseId,
// // //       invoiceNumber: input.invoiceNumber?.trim() || null,
// // //       referenceNumber: input.referenceNumber?.trim() || null,
// // //       amount: String(input.amount),
// // //       currency: input.currency?.trim() || "SYP",
// // //       description: input.description?.trim() || null,
// // //       source: input.source ?? "manual",
// // //       createdBy: input.createdBy,
// // //     });
// // //     const id = Number(result[0].insertId);
// // //     await writeAdminAudit(tx, {
// // //       actorId: input.createdBy,
// // //       action: "financial_entry_created",
// // //       entityType: "import_batch",
// // //       entityId: id,
// // //       entityLabel: input.entryNumber.trim(),
// // //       details: `إضافة قيد مالي بقيمة ${input.amount} ${input.currency ?? "SYP"}.`,
// // //     });
// // //     return { success: true as const, id };
// // //   });
// // // }

// // // export async function listFinancialEntries(warehouseIds?: number[] | null) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const conditions = warehouseIds?.length
// // //     ? [inArray(financialEntries.warehouseId, warehouseIds)]
// // //     : [];
// // //   return db
// // //     .select({
// // //       id: financialEntries.id,
// // //       entryNumber: financialEntries.entryNumber,
// // //       entryDate: financialEntries.entryDate,
// // //       warehouseId: financialEntries.warehouseId,
// // //       invoiceNumber: financialEntries.invoiceNumber,
// // //       disbursementNumber: financialEntries.disbursementNumber,
// // //       receiptMemoNumber: financialEntries.receiptMemoNumber,
// // //       referenceNumber: financialEntries.referenceNumber,
// // //       amount: financialEntries.amount,
// // //       currency: financialEntries.currency,
// // //       description: financialEntries.description,
// // //       source: financialEntries.source,
// // //       warehouseName: warehouses.name,
// // //     })
// // //     .from(financialEntries)
// // //     .innerJoin(warehouses, eq(financialEntries.warehouseId, warehouses.id))
// // //     .where(conditions.length ? and(...conditions) : undefined)
// // //     .orderBy(desc(financialEntries.entryDate), desc(financialEntries.id));
// // // }

// // // export async function reconcileMemo(memoId: number, matchedBy: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const [memo] = await tx
// // //       .select({
// // //         id: memos.id,
// // //         warehouseId: memos.warehouseId,
// // //         memoNumber: memos.memoNumber,
// // //         sourceMemoNumber: memos.sourceMemoNumber,
// // //         invoiceNumber: memos.invoiceNumber,
// // //         referenceNumber: memos.referenceNumber,
// // //       })
// // //       .from(memos)
// // //       .where(eq(memos.id, memoId))
// // //       .limit(1);
// // //     if (!memo) throw new Error("المذكرة غير موجودة.");
// // //     const [totals] = await tx
// // //       .select({ total: sql<string>`coalesce(sum(${memoItems.quantity} * coalesce(${memoItems.unitPrice}, 0)), 0)` })
// // //       .from(memoItems)
// // //       .where(eq(memoItems.memoId, memoId));
// // //     const internalWithoutLegacyPrefix = memo.memoNumber.replace(/^legacy[-_]/i, "");
// // //     const importedMemoKey = internalWithoutLegacyPrefix.match(
// // //       /^(?:SRC|CST)-(.+)-\d{8}-.+$/i
// // //     );
// // //     const dateSuffixedMemoKey = internalWithoutLegacyPrefix.match(/^(.+)-\d{8}$/);
// // //     const displayMemoNumber =
// // //       memo.sourceMemoNumber?.trim() ||
// // //       importedMemoKey?.[1] ||
// // //       dateSuffixedMemoKey?.[1] ||
// // //       internalWithoutLegacyPrefix;
// // //     const keys = [memo.invoiceNumber, memo.referenceNumber, displayMemoNumber, memo.memoNumber]
// // //       .filter(Boolean)
// // //       .map(value => String(value));
// // //     const candidates = await tx
// // //       .select()
// // //       .from(financialEntries)
// // //       .where(
// // //         and(
// // //           eq(financialEntries.warehouseId, memo.warehouseId),
// // //           or(
// // //             ...keys.flatMap(key => [
// // //               eq(financialEntries.entryNumber, key),
// // //               eq(financialEntries.invoiceNumber, key),
// // //               eq(financialEntries.referenceNumber, key),
// // //               eq(financialEntries.receiptMemoNumber, key),
// // //             ])
// // //           )
// // //         )
// // //       )
// // //       .limit(1);
// // //     const entry = candidates[0];
// // //     const memoTotal = Number(totals?.total ?? 0);
// // //     const entryAmount = Number(entry?.amount ?? 0);
// // //     const receiptMemoMatches =
// // //       !entry?.receiptMemoNumber ||
// // //       entry.receiptMemoNumber.trim() === displayMemoNumber.trim();
// // //     const status = !entry
// // //       ? "not_found"
// // //       : receiptMemoMatches && Math.abs(memoTotal - entryAmount) < 0.01
// // //         ? "matched"
// // //         : "mismatch";
// // //     const differenceAmount = entry ? memoTotal - entryAmount : memoTotal;
// // //     await tx.delete(memoReconciliations).where(eq(memoReconciliations.memoId, memoId));
// // //     await tx.insert(memoReconciliations).values({
// // //       memoId,
// // //       financialEntryId: entry?.id ?? null,
// // //       status,
// // //       differenceAmount: String(differenceAmount),
// // //       matchedBy,
// // //       matchedAt: new Date(),
// // //       notes: status === "not_found"
// // //         ? "لم يتم العثور على قيد مالي مطابق."
// // //         : !receiptMemoMatches
// // //           ? `رقم مذكرة الاستلام في المالية (${entry?.receiptMemoNumber}) لا يطابق مذكرة المستودع (${displayMemoNumber}).`
// // //           : null,
// // //     });
// // //     await writeAdminAudit(tx, {
// // //       actorId: matchedBy,
// // //       action: "memo_reconciled",
// // //       entityType: "memo",
// // //       entityId: memoId,
// // //       entityLabel: memo.memoNumber,
// // //       details: `نتيجة المطابقة المالية: ${status}؛ الفرق ${differenceAmount}.`,
// // //     });
// // //     return {
// // //       status,
// // //       memoTotal,
// // //       financialTotal: entry ? entryAmount : null,
// // //       differenceAmount,
// // //       financialEntry: entry ?? null,
// // //     };
// // //   });
// // // }

// // // export async function getMemoReconciliation(memoId: number) {
// // //   const db = await getDb();
// // //   if (!db) return null;
// // //   const [row] = await db
// // //     .select({
// // //       id: memoReconciliations.id,
// // //       memoId: memoReconciliations.memoId,
// // //       financialEntryId: memoReconciliations.financialEntryId,
// // //       status: memoReconciliations.status,
// // //       differenceAmount: memoReconciliations.differenceAmount,
// // //       matchedAt: memoReconciliations.matchedAt,
// // //       notes: memoReconciliations.notes,
// // //       entryNumber: financialEntries.entryNumber,
// // //       financialAmount: financialEntries.amount,
// // //     })
// // //     .from(memoReconciliations)
// // //     .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
// // //     .where(eq(memoReconciliations.memoId, memoId))
// // //     .limit(1);
// // //   return row ?? null;
// // // }

// // // export async function getNextMemoSerialNumber(
// // //   type: "inbound" | "outbound" = "inbound",
// // //   classification: MemoClassification = "purchase",
// // //   folderNumber?: string
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) return "1";
// // //   const normalizedFolder = folderNumber?.trim();
// // //   if (!normalizedFolder) return "1";
// // //   // التسلسل داخل المجلد مستقل لكل نوع مذكرة: مذكرات نوع آخر في المجلد
// // //   // نفسه لا تقدّم الرقم المقترح لهذا النوع.
// // //   const rows = await db
// // //     .select({
// // //       memoNumber: memos.memoNumber,
// // //       itemCount: count(memoItems.id),
// // //       type: memos.type,
// // //       notes: memos.notes,
// // //     })
// // //     .from(memos)
// // //     .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
// // //     .where(eq(memos.folderNumber, normalizedFolder))
// // //     .groupBy(memos.id);
// // //   // قيد قاعدة البيانات على (الاتجاه، المجلد، الرقم): الرقم المقترح يجب أن
// // //   // يكون حرًا فعليًا في المجلد، لا رقم النوع التالي فقط.
// // //   return String(
// // //     nextAvailableMemoSerial(rows, type, classification) ??
// // //       MEMOS_PER_FOLDER + 1
// // //   );
// // // }

// // // export async function getNextMemoId() {
// // //   const db = await getDb();
// // //   if (!db) return "1";
// // //   const [latestMemo] = await db
// // //     .select({ id: memos.id })
// // //     .from(memos)
// // //     .orderBy(desc(memos.id))
// // //     .limit(1);
// // //   return String((latestMemo?.id ?? 0) + 1);
// // // }

// // // export async function listJournalLines(input: {
// // //   type: "inbound" | "outbound";
// // //   fromDate?: Date;
// // //   toDate?: Date;
// // //   limit?: number;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const conditions = [eq(memos.type, input.type), eq(memos.status, "approved")];
// // //   if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
// // //   if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
// // //   return db
// // //     .select({
// // //       id: memoItems.id,
// // //       memoId: memos.id,
// // //       memoNumber: memos.memoNumber,
// // //       memoDate: memos.memoDate,
// // //       memoStatus: memos.status,
// // //       notes: memos.notes,
// // //       materialCode: materials.code,
// // //       materialName: materials.name,
// // //       materialDescription: materials.description,
// // //       unit: materials.unit,
// // //       warehouseId: memos.warehouseId,
// // //       quantity: memoItems.quantity,
// // //       partyName: parties.name,
// // //       warehouseName: warehouses.name,
// // //     })
// // //     .from(memoItems)
// // //     .innerJoin(memos, eq(memoItems.memoId, memos.id))
// // //     .innerJoin(materials, eq(memoItems.materialId, materials.id))
// // //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// // //     .leftJoin(parties, eq(memos.partyId, parties.id))
// // //     .where(and(...conditions))
// // //     .orderBy(memos.memoDate, memos.id, memoItems.id)
// // //     .limit(input.limit ?? 10_000);
// // // }

// // // export async function createMemo(input: {
// // //   type: "inbound" | "outbound";
// // //   classification: MemoClassification;
// // //   memoNumber: string;
// // //   warehouseId: number;
// // //   partyId?: number;
// // //   folderNumber?: string;
// // //   orderNumber?: string;
// // //   orderDate?: Date;
// // //   invoiceNumber?: string;
// // //   invoiceDate?: Date;
// // //   referenceNumber?: string;
// // //   memoDate: Date;
// // //   notes?: string;
// // //   createdBy: number;
// // //   items: Array<{
// // //     materialId: number;
// // //     quantity: number;
// // //     unitPrice?: number;
// // //     notes?: string;
// // //   }>;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   if (input.items.length === 0)
// // //     throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
// // //   return db.transaction(async tx => {
// // //     const status = "approved" as const;
// // //     const postedAt = new Date();
// // //     const memoNumber = input.memoNumber.trim();
// // //     const folderNumber = input.folderNumber?.trim() || "";
// // //     if (!folderNumber)
// // //       throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
// // //     if (
// // //       !/^\d+$/.test(memoNumber) ||
// // //       Number(memoNumber) < 1 ||
// // //       Number(memoNumber) > MEMOS_PER_FOLDER
// // //     )
// // //       throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
// // //     if (!input.referenceNumber?.trim())
// // //       throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
// // //     const sameNumberRows = await tx
// // //       .select({ id: memos.id, type: memos.type, notes: memos.notes })
// // //       .from(memos)
// // //       .where(
// // //         and(
// // //           eq(memos.type, input.type),
// // //           eq(memos.folderNumber, folderNumber),
// // //           eq(memos.memoNumber, memoNumber)
// // //         )
// // //       );
// // //     if (sameNumberRows.length > 0)
// // //       throw new Error(
// // //         `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber} لمذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} أخرى. اختر رقمًا آخر أو حدّث النموذج ليقترح الرقم الحر التالي.`
// // //       );
// // //     {
// // //       const previousRows = await tx
// // //         .select({
// // //           memoNumber: memos.memoNumber,
// // //           itemCount: count(memoItems.id),
// // //           type: memos.type,
// // //           notes: memos.notes,
// // //         })
// // //         .from(memos)
// // //         .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
// // //         .where(eq(memos.folderNumber, folderNumber))
// // //         .groupBy(memos.id);
// // //       const newPageCount = memoPageCount(input.items.length);
// // //       const expectedSerial = nextAvailableMemoSerial(
// // //         previousRows,
// // //         input.type,
// // //         input.classification,
// // //         newPageCount
// // //       );
// // //       if (expectedSerial === null)
// // //         throw new Error(`لا توجد أرقام صفحات حرة كافية لهذه المذكرة في المجلد ${folderNumber} (الحد الأقصى ${MEMOS_PER_FOLDER} صفحة). اختر مجلدًا آخر.`);
// // //       if (Number(memoNumber) !== expectedSerial)
// // //         throw new Error(`الرقم التسلسلي الحر التالي لهذا النوع في المجلد هو ${expectedSerial} (الأرقام قبله محجوزة لمذكرات أخرى في المجلد نفسه). حدّث النموذج ثم حاول مرة أخرى.`);
// // //       if (!memoSerialRangeFits(expectedSerial, newPageCount))
// // //         throw new Error(`المذكرة تحتاج إلى ${newPageCount} صفحات، ولا تكفي أرقام المجلد المتبقية. حد المجلد ${MEMOS_PER_FOLDER} صفحة.`);
// // //     }
// // //     if (input.partyId) {
// // //       const [party] = await tx
// // //         .select({ type: parties.type })
// // //         .from(parties)
// // //         .where(eq(parties.id, input.partyId))
// // //         .limit(1);
// // //       const allowed =
// // //         input.classification === "purchase"
// // //           ? ["supplier", "both"]
// // //           : input.classification === "transfer"
// // //             ? ["internal", "both"]
// // //             : ["recipient", "internal", "both"];
// // //       if (!party || !allowed.includes(party.type))
// // //         throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
// // //     }
// // //     const financialNumber = input.referenceNumber?.trim() || null;
// // //     let result;
// // //     try {
// // //       result = await tx.insert(memos).values({
// // //       type: input.type,
// // //       memoNumber,
// // //       status,
// // //       approvedBy: input.createdBy,
// // //       approvedAt: postedAt,
// // //       reviewedBy: input.createdBy,
// // //       reviewedAt: postedAt,
// // //       warehouseId: input.warehouseId,
// // //       partyId: input.partyId ?? null,
// // //       folderNumber: folderNumber || null,
// // //       orderNumber: input.orderNumber?.trim() || null,
// // //       orderDate: input.orderDate ?? null,
// // //       invoiceNumber: input.invoiceNumber?.trim() || null,
// // //       invoiceDate: input.invoiceDate ?? null,
// // //       referenceNumber: financialNumber,
// // //       memoDate: input.memoDate,
// // //       notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
// // //         createdBy: input.createdBy,
// // //       });
// // //     } catch (error) {
// // //       const message = error instanceof Error ? error.message : String(error);
// // //       if (/duplicate|memos_type_folder_number_uq|ER_DUP_ENTRY/i.test(message))
// // //         throw new Error(
// // //           `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber}. حدّث النموذج ليقترح الرقم الحر التالي ثم حاول مرة أخرى.`
// // //         );
// // //       throw error;
// // //     }
// // //     const memoId = Number(result[0].insertId);
// // //     await tx.insert(memoItems).values(
// // //       input.items.map(item => ({
// // //         memoId,
// // //         materialId: item.materialId,
// // //         quantity: String(item.quantity),
// // //         unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
// // //         notes: item.notes?.trim() || null,
// // //       }))
// // //     );
// // //     const insertedItems = await tx
// // //       .select()
// // //       .from(memoItems)
// // //       .where(eq(memoItems.memoId, memoId));
// // //     for (const item of insertedItems) {
// // //       const quantity = Number(item.quantity);
// // //       const [balance] = await tx
// // //         .select()
// // //         .from(inventoryBalances)
// // //         .where(
// // //           and(
// // //             eq(inventoryBalances.materialId, item.materialId),
// // //             eq(inventoryBalances.warehouseId, input.warehouseId)
// // //           )
// // //         )
// // //         .limit(1)
// // //         .for("update");
// // //       if (
// // //         input.type === "outbound" &&
// // //         (!balance || Number(balance.onHandQuantity) < quantity)
// // //       ) {
// // //         const [material] = await tx
// // //           .select({ name: materials.name, code: materials.code })
// // //           .from(materials)
// // //           .where(eq(materials.id, item.materialId))
// // //           .limit(1);
// // //         const available = Number(balance?.onHandQuantity ?? 0);
// // //         throw new Error(
// // //           `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
// // //         );
// // //       }
// // //       if (balance) {
// // //         const updatedQuantity =
// // //           input.type === "inbound"
// // //             ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
// // //             : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
// // //         await tx
// // //           .update(inventoryBalances)
// // //           .set({ onHandQuantity: updatedQuantity })
// // //           .where(eq(inventoryBalances.id, balance.id));
// // //       } else {
// // //         await tx.insert(inventoryBalances).values({
// // //           materialId: item.materialId,
// // //           warehouseId: input.warehouseId,
// // //           partyId: input.partyId ?? null,
// // //           openingQuantity: "0",
// // //           onHandQuantity: String(quantity),
// // //           reservedQuantity: "0",
// // //         });
// // //       }
// // //       await tx.insert(stockMovements).values({
// // //         materialId: item.materialId,
// // //         warehouseId: input.warehouseId,
// // //         partyId: input.partyId ?? null,
// // //         memoId,
// // //         memoItemId: item.id,
// // //         movementType: input.type,
// // //         quantityIn: String(input.type === "inbound" ? quantity : 0),
// // //         quantityOut: String(input.type === "outbound" ? quantity : 0),
// // //         occurredAt: input.memoDate,
// // //         createdBy: input.createdBy,
// // //       });
// // //     }
// // //     await writeAdminAudit(tx, {
// // //       actorId: input.createdBy,
// // //       action: "memo_created",
// // //       entityType: "memo",
// // //       entityId: memoId,
// // //       entityLabel: memoNumber,
// // //       details: `إنشاء مذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} وترحيل ${input.items.length} مادة إلى المخزون.`,
// // //     });
// // //     return { success: true as const, id: memoId, status };
// // //   });
// // // }

// // // export async function getMemoDetails(id: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   const [header] = await db
// // //     .select({
// // //       id: memos.id,
// // //       type: memos.type,
// // //       memoNumber: memos.memoNumber,
// // //       sourceMemoNumber: memos.sourceMemoNumber,
// // //       status: memos.status,
// // //       warehouseId: memos.warehouseId,
// // //       partyId: memos.partyId,
// // //       memoDate: memos.memoDate,
// // //       folderNumber: memos.folderNumber,
// // //       orderNumber: memos.orderNumber,
// // //       orderDate: memos.orderDate,
// // //       invoiceNumber: memos.invoiceNumber,
// // //       invoiceDate: memos.invoiceDate,
// // //       referenceNumber: memos.referenceNumber,
// // //       notes: memos.notes,
// // //       // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) خادمًا وواجهةً.
// // //       createdAt: memos.createdAt,
// // //       partyName: parties.name,
// // //       partyType: parties.type,
// // //       warehouseName: warehouses.name,
// // //     })
// // //     .from(memos)
// // //     .leftJoin(parties, eq(memos.partyId, parties.id))
// // //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// // //     .where(eq(memos.id, id))
// // //     .limit(1);
// // //   if (!header) throw new Error("المذكرة غير موجودة.");
// // //   const items = await db
// // //     .select({
// // //       id: memoItems.id,
// // //       materialId: memoItems.materialId,
// // //       code: materials.code,
// // //       name: materials.name,
// // //       unit: materials.unit,
// // //       quantity: memoItems.quantity,
// // //       unitPrice: memoItems.unitPrice,
// // //       notes: memoItems.notes,
// // //     })
// // //     .from(memoItems)
// // //     .innerJoin(materials, eq(memoItems.materialId, materials.id))
// // //     .where(eq(memoItems.memoId, id));
// // //   return { ...header, items };
// // // }

// // // export async function getMemoDetailsByNumber(memoNumber: string) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   const rows = await db
// // //     .select({ id: memos.id })
// // //     .from(memos)
// // //     .where(eq(memos.memoNumber, memoNumber.trim()))
// // //     .limit(2);
// // //   if (!rows.length) throw new Error("المذكرة غير موجودة.");
// // //   if (rows.length > 1)
// // //     throw new Error(
// // //       "هذا الرقم المتسلسل استُخدم أكثر من مرة بسبب تكرار الدورة من 1 إلى 50. افتح المذكرة المطلوبة من سجل المذكرات."
// // //     );
// // //   return getMemoDetails(rows[0].id);
// // // }

// // // export async function updateMemo(input: {
// // //   id: number;
// // //   classification: MemoClassification;
// // //   memoNumber: string;
// // //   warehouseId: number;
// // //   partyId?: number;
// // //   folderNumber?: string;
// // //   orderNumber?: string;
// // //   orderDate?: Date;
// // //   invoiceNumber?: string;
// // //   invoiceDate?: Date;
// // //   referenceNumber?: string;
// // //   memoDate: Date;
// // //   notes?: string;
// // //   updatedBy: number;
// // //   items: Array<{
// // //     materialId: number;
// // //     quantity: number;
// // //     unitPrice?: number;
// // //     notes?: string;
// // //   }>;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   if (!input.items.length)
// // //     throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
// // //   return db.transaction(async tx => {
// // //     const [memo] = await tx
// // //       .select({
// // //         id: memos.id,
// // //         type: memos.type,
// // //         status: memos.status,
// // //         memoNumber: memos.memoNumber,
// // //         folderNumber: memos.folderNumber,
// // //       })
// // //       .from(memos)
// // //       .where(eq(memos.id, input.id))
// // //       .limit(1);
// // //     if (!memo) throw new Error("المذكرة غير موجودة.");
// // //     const memoNumber = input.memoNumber.trim();
// // //     const folderNumber = input.folderNumber?.trim() || "";
// // //     if (!folderNumber)
// // //       throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
// // //     if (
// // //       !/^\d+$/.test(memoNumber) ||
// // //       Number(memoNumber) < 1 ||
// // //       Number(memoNumber) > MEMOS_PER_FOLDER
// // //     )
// // //       throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
// // //     if (!input.referenceNumber?.trim())
// // //       throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
// // //     if (input.partyId) {
// // //       const [party] = await tx
// // //         .select({ type: parties.type })
// // //         .from(parties)
// // //         .where(eq(parties.id, input.partyId))
// // //         .limit(1);
// // //       const allowed =
// // //         input.classification === "purchase"
// // //           ? ["supplier", "both"]
// // //           : input.classification === "transfer"
// // //             ? ["internal", "both"]
// // //             : ["recipient", "internal", "both"];
// // //       if (!party || !allowed.includes(party.type))
// // //         throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
// // //     }
// // //     const otherMemoRows = await tx
// // //       .select({
// // //         memoNumber: memos.memoNumber,
// // //         itemCount: count(memoItems.id),
// // //         type: memos.type,
// // //         notes: memos.notes,
// // //       })
// // //       .from(memos)
// // //       .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
// // //       .where(
// // //         and(
// // //           eq(memos.folderNumber, folderNumber),
// // //           sql`${memos.id} <> ${input.id}`
// // //         )
// // //       )
// // //       .groupBy(memos.id);
// // //     // تداخل الصفحات يُفحص ضمن اتجاه المذكرة كله في المجلد، لأن قيد قاعدة
// // //     // البيانات على (الاتجاه، المجلد، الرقم) لا يميّز بين التصنيفات.
// // //     const otherMemos = otherMemoRows.filter(row => row.type === memo.type);
// // //     const updatedPageCount = memoPageCount(input.items.length);
// // //     if (!memoSerialRangeFits(Number(memoNumber), updatedPageCount))
// // //       throw new Error(`عدد صفحات المذكرة يتجاوز الحد الأقصى للمجلد (${MEMOS_PER_FOLDER}).`);
// // //     const [currentItemsCount] = await tx
// // //       .select({ itemCount: count(memoItems.id) })
// // //       .from(memoItems)
// // //       .where(eq(memoItems.memoId, input.id))
// // //       .groupBy(memoItems.memoId);
// // //     const samePageRange =
// // //       memo.memoNumber === memoNumber &&
// // //       (memo.folderNumber ?? "") === folderNumber &&
// // //       memoPageCount(Number(currentItemsCount?.itemCount ?? 0)) ===
// // //         updatedPageCount;
// // //     if (
// // //       otherMemos.some(row =>
// // //         memoSerialRangesOverlap(
// // //           Number(memoNumber),
// // //           updatedPageCount,
// // //           Number(row.memoNumber),
// // //           memoPageCount(Number(row.itemCount))
// // //         )
// // //       ) && !samePageRange
// // //     )
// // //       throw new Error("تعديل المواد يتداخل مع أرقام صفحات مذكرة أخرى في المجلد.");
// // //     const financialNumber = input.referenceNumber?.trim() || null;
// // //     const oldMovements = await tx
// // //       .select()
// // //       .from(stockMovements)
// // //       .where(eq(stockMovements.memoId, input.id))
// // //       .for("update");
// // //     for (const movement of oldMovements) {
// // //       const [balance] = await tx
// // //         .select()
// // //         .from(inventoryBalances)
// // //         .where(
// // //           and(
// // //             eq(inventoryBalances.materialId, movement.materialId),
// // //             eq(inventoryBalances.warehouseId, movement.warehouseId),
// // //             movement.partyId === null
// // //               ? sql`${inventoryBalances.partyId} IS NULL`
// // //               : eq(inventoryBalances.partyId, movement.partyId)
// // //           )
// // //         )
// // //         .limit(1)
// // //         .for("update");
// // //       if (balance) {
// // //         await tx
// // //           .update(inventoryBalances)
// // //           .set({
// // //             onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
// // //           })
// // //           .where(eq(inventoryBalances.id, balance.id));
// // //       }
// // //     }
// // //     await tx.delete(stockMovements).where(eq(stockMovements.memoId, input.id));
// // //     await tx
// // //       .update(memos)
// // //       .set({
// // //         memoNumber: input.memoNumber.trim(),
// // //         warehouseId: input.warehouseId,
// // //         partyId: input.partyId ?? null,
// // //         folderNumber: folderNumber || null,
// // //         orderNumber: input.orderNumber?.trim() || null,
// // //         orderDate: input.orderDate ?? null,
// // //         invoiceNumber: input.invoiceNumber?.trim() || null,
// // //         invoiceDate: input.invoiceDate ?? null,
// // //         referenceNumber: financialNumber,
// // //         memoDate: input.memoDate,
// // //         notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
// // //       })
// // //       .where(eq(memos.id, input.id));
// // //     await tx.delete(memoItems).where(eq(memoItems.memoId, input.id));
// // //     await tx.insert(memoItems).values(
// // //       input.items.map(item => ({
// // //         memoId: input.id,
// // //         materialId: item.materialId,
// // //         quantity: String(item.quantity),
// // //         unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
// // //         notes: item.notes?.trim() || null,
// // //       }))
// // //     );
// // //     const updatedItems = await tx
// // //       .select()
// // //       .from(memoItems)
// // //       .where(eq(memoItems.memoId, input.id));
// // //     for (const item of updatedItems) {
// // //       const quantity = Number(item.quantity);
// // //       const [balance] = await tx
// // //         .select()
// // //         .from(inventoryBalances)
// // //         .where(
// // //           and(
// // //             eq(inventoryBalances.materialId, item.materialId),
// // //             eq(inventoryBalances.warehouseId, input.warehouseId)
// // //           )
// // //         )
// // //         .limit(1)
// // //         .for("update");
// // //       if (memo.type === "outbound" && (!balance || Number(balance.onHandQuantity) < quantity)) {
// // //         const [material] = await tx
// // //           .select({ name: materials.name, code: materials.code })
// // //           .from(materials)
// // //           .where(eq(materials.id, item.materialId))
// // //           .limit(1);
// // //         const available = Number(balance?.onHandQuantity ?? 0);
// // //         throw new Error(
// // //           `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
// // //         );
// // //       }
// // //       if (balance) {
// // //         const updatedQuantity = memo.type === "inbound"
// // //           ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
// // //           : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
// // //         await tx.update(inventoryBalances).set({ onHandQuantity: updatedQuantity }).where(eq(inventoryBalances.id, balance.id));
// // //       } else {
// // //         await tx.insert(inventoryBalances).values({
// // //           materialId: item.materialId,
// // //           warehouseId: input.warehouseId,
// // //           partyId: input.partyId ?? null,
// // //           openingQuantity: "0",
// // //           onHandQuantity: String(memo.type === "inbound" ? quantity : -quantity),
// // //           reservedQuantity: "0",
// // //         });
// // //       }
// // //       await tx.insert(stockMovements).values({
// // //         materialId: item.materialId,
// // //         warehouseId: input.warehouseId,
// // //         partyId: input.partyId ?? null,
// // //         memoId: input.id,
// // //         memoItemId: item.id,
// // //         movementType: memo.type,
// // //         quantityIn: String(memo.type === "inbound" ? quantity : 0),
// // //         quantityOut: String(memo.type === "outbound" ? quantity : 0),
// // //         occurredAt: input.memoDate,
// // //         createdBy: input.updatedBy,
// // //       });
// // //     }
// // //     await writeAdminAudit(tx, {
// // //       actorId: input.updatedBy,
// // //       action: "memo_created",
// // //       entityType: "memo",
// // //       entityId: input.id,
// // //       entityLabel: input.memoNumber.trim(),
// // //       details: `تعديل المذكرة: تحديث الرأس واستبدال ${input.items.length} مادة.`,
// // //     });
// // //     return { success: true as const, id: input.id };
// // //   });
// // // }

// // // export async function cancelMemo(id: number, cancelledBy: number) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const [memo] = await tx
// // //       .select({
// // //         id: memos.id,
// // //         memoNumber: memos.memoNumber,
// // //         status: memos.status,
// // //         notes: memos.notes,
// // //       })
// // //       .from(memos)
// // //       .where(eq(memos.id, id))
// // //       .limit(1);
// // //     if (!memo) throw new Error("المذكرة غير موجودة.");
// // //     if (memo.status === "approved")
// // //       throw new Error(
// // //         "لا يمكن إلغاء مذكرة معتمدة؛ حفاظًا على سلامة الرصيد والحركة التاريخية."
// // //       );
// // //     await tx
// // //       .update(memos)
// // //       .set({
// // //         status: "cancelled",
// // //         reviewedBy: cancelledBy,
// // //         reviewedAt: new Date(),
// // //         notes: `${memo.notes || ""}${memo.notes ? " — " : ""}أُلغيت إداريًا دون حذف السجل.`,
// // //       })
// // //       .where(eq(memos.id, id));
// // //     await writeAdminAudit(tx, {
// // //       actorId: cancelledBy,
// // //       action: "memo_cancelled",
// // //       entityType: "memo",
// // //       entityId: id,
// // //       entityLabel: memo.memoNumber,
// // //       details: "إلغاء إداري للمذكرة من دون حذف سجلها.",
// // //     });
// // //     return { success: true as const };
// // //   });
// // // }

// // // export async function listInventoryBalances(options?: {
// // //   fromDate?: Date;
// // //   toDate?: Date;
// // //   search?: string;
// // //   limit?: number;
// // //   offset?: number;
// // //   onlyMoved?: boolean;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const limit = options?.limit ?? 10_000;
// // //   const term = options?.search?.trim();
// // //   const materialSearch = term
// // //     ? or(
// // //       like(materials.code, `%${term}%`),
// // //       like(materials.name, `%${term}%`),
// // //       like(materials.barcode, `%${term}%`)
// // //     )
// // //     : undefined;
// // //   const pageMaterials = await db
// // //     .select({
// // //       id: materials.id,
// // //       code: materials.code,
// // //       name: materials.name,
// // //       description: materials.description,
// // //       unit: materials.unit,
// // //       minimumStock: materials.minimumStock,
// // //     })
// // //     .from(materials)
// // //     .where(materialSearch)
// // //     .orderBy(materials.code, materials.id)
// // //     .limit(limit)
// // //     .offset(options?.offset ?? 0);
// // //   if (!pageMaterials.length) return [];

// // //   const materialIds = pageMaterials.map(material => material.id);
// // //   const movementFilters = [inArray(stockMovements.materialId, materialIds)];
// // //   if (options?.fromDate)
// // //     movementFilters.push(gte(stockMovements.occurredAt, options.fromDate));
// // //   if (options?.toDate)
// // //     movementFilters.push(lte(stockMovements.occurredAt, options.toDate));
// // //   const openingMovementFilters = [
// // //     inArray(stockMovements.materialId, materialIds),
// // //   ];
// // //   if (options?.fromDate)
// // //     openingMovementFilters.push(
// // //       lt(stockMovements.occurredAt, options.fromDate)
// // //     );
// // //   const [balanceRows, movementRows, openingMovementRows] = await Promise.all([
// // //     db
// // //       .select({
// // //         id: inventoryBalances.id,
// // //         materialId: inventoryBalances.materialId,
// // //         warehouseId: inventoryBalances.warehouseId,
// // //         partyId: inventoryBalances.partyId,
// // //         openingQuantity: inventoryBalances.openingQuantity,
// // //         onHandQuantity: inventoryBalances.onHandQuantity,
// // //         warehouseName: warehouses.name,
// // //         partyName: parties.name,
// // //       })
// // //       .from(inventoryBalances)
// // //       .leftJoin(warehouses, eq(inventoryBalances.warehouseId, warehouses.id))
// // //       .leftJoin(parties, eq(inventoryBalances.partyId, parties.id))
// // //       .where(inArray(inventoryBalances.materialId, materialIds)),
// // //     db
// // //       .select({
// // //         materialId: stockMovements.materialId,
// // //         movementType: stockMovements.movementType,
// // //         quantityIn: stockMovements.quantityIn,
// // //         quantityOut: stockMovements.quantityOut,
// // //         notes: memos.notes,
// // //       })
// // //       .from(stockMovements)
// // //       .leftJoin(memos, eq(stockMovements.memoId, memos.id))
// // //       .where(and(...movementFilters)),
// // //     db
// // //       .select({
// // //         materialId: stockMovements.materialId,
// // //         quantityIn: stockMovements.quantityIn,
// // //         quantityOut: stockMovements.quantityOut,
// // //       })
// // //       .from(stockMovements)
// // //       .where(and(...openingMovementFilters)),
// // //   ]);

// // //   const inventoryRows = pageMaterials.map(material => {
// // //       const balances = balanceRows.filter(
// // //         row => row.materialId === material.id
// // //       );
// // //       const movements = movementRows.filter(
// // //         row => row.materialId === material.id
// // //       );
// // //       const openingMovements = openingMovementRows.filter(
// // //         row => row.materialId === material.id
// // //       );
// // //       const quantities = movements.reduce(
// // //         (total, row) => {
// // //           const quantityIn = Number(row.quantityIn ?? 0);
// // //           const quantityOut = Number(row.quantityOut ?? 0);
// // //           const notes = row.notes ?? "";
// // //           if (
// // //             row.movementType === "inbound" ||
// // //             row.movementType === "transfer_in"
// // //           )
// // //             total.inbound += quantityIn;
// // //           if (
// // //             row.movementType === "outbound" ||
// // //             row.movementType === "transfer_out"
// // //           )
// // //             total.outbound += quantityOut;
// // //           if (row.movementType === "inbound" && notes.includes("استلام"))
// // //             total.receipt += quantityIn;
// // //           if (
// // //             row.movementType === "inbound" &&
// // //             (notes.includes("إدخال") || notes.includes("إرجاع"))
// // //           )
// // //             total.returned += quantityIn;
// // //           return total;
// // //         },
// // //         { inbound: 0, outbound: 0, receipt: 0, returned: 0 }
// // //       );
// // //       const locations = Array.from(
// // //         new Set(
// // //           balances
// // //             .map(row => row.partyName || row.warehouseName)
// // //             .filter(Boolean)
// // //         )
// // //       );
// // //       const firstBalance = balances[0];
// // //       const storedOpeningQuantity = balances.reduce(
// // //         (total, row) => total + Number(row.openingQuantity ?? 0),
// // //         0
// // //       );
// // //       const openingQuantity =
// // //         storedOpeningQuantity +
// // //         (options?.fromDate
// // //           ? openingMovements.reduce(
// // //             (total, row) =>
// // //               total +
// // //               Number(row.quantityIn ?? 0) -
// // //               Number(row.quantityOut ?? 0),
// // //             0
// // //           )
// // //           : 0);
// // //       const periodInbound = movements.reduce(
// // //         (total, row) => total + Number(row.quantityIn ?? 0),
// // //         0
// // //       );
// // //       const periodOutbound = movements.reduce(
// // //         (total, row) => total + Number(row.quantityOut ?? 0),
// // //         0
// // //       );
// // //       const remainingQuantity =
// // //         openingQuantity + periodInbound - periodOutbound;
// // //       return {
// // //         id: firstBalance?.id ?? -material.id,
// // //         materialId: material.id,
// // //         materialIds: [material.id],
// // //         warehouseId: firstBalance?.warehouseId ?? 0,
// // //         partyId: firstBalance?.partyId ?? null,
// // //         code: material.code,
// // //         name: material.name,
// // //         description: material.description,
// // //         unit: material.unit,
// // //         openingQuantity: String(openingQuantity),
// // //         onHandQuantity: String(remainingQuantity),
// // //         minimumStock: material.minimumStock,
// // //         warehouseName:
// // //           locations.length <= 1
// // //             ? (locations[0] ?? "")
// // //             : "متعدد الجهات / المستودعات",
// // //         partyName: null,
// // //         inboundQuantity: String(quantities.inbound),
// // //         receiptQuantity: String(quantities.receipt),
// // //         returnQuantity: String(quantities.returned),
// // //         outboundQuantity: String(quantities.outbound),
// // //       };
// // //     // الجرد السنوي يعرض كل مادة لها رصيد تاريخي متبقٍ حتى تاريخ النهاية، حتى لو لم تتحرك خلال السنة.
// // //   });
// // //   return mergeInventoryRowsByMaterialCode(inventoryRows).filter(
// // //     row => Number(row.onHandQuantity) > 0
// // //   );
// // // }

// // // export async function listInventoryBalancePage(options?: {
// // //   fromDate?: Date;
// // //   toDate?: Date;
// // //   search?: string;
// // //   limit?: number;
// // //   offset?: number;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) return { rows: [], hasMore: false, total: 0 };
// // //   const pageSize = Math.min(Math.max(options?.limit ?? 20, 1), 100);
// // //   const offset = options?.offset ?? 0;
// // //   const allRows = await listInventoryBalances({
// // //     ...options,
// // //     limit: 20_000,
// // //     offset: 0,
// // //   });
// // //   const total = allRows.length;
// // //   const rows = allRows.slice(offset, offset + pageSize);
// // //   return { rows, hasMore: offset + rows.length < total, total };
// // // }

// // // export async function getMaterialWarehouseBalance(input: {
// // //   materialId?: number;
// // //   warehouseId?: number;
// // //   allowedWarehouseIds?: number[] | null;
// // // }) {
// // //   if (!input.materialId || !input.warehouseId) return null;
// // //   if (
// // //     Array.isArray(input.allowedWarehouseIds) &&
// // //     !input.allowedWarehouseIds.includes(input.warehouseId)
// // //   ) {
// // //     return null;
// // //   }
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   const [[material], [warehouse], [balance]] = await Promise.all([
// // //     db
// // //       .select({
// // //         id: materials.id,
// // //         code: materials.code,
// // //         name: materials.name,
// // //         unit: materials.unit,
// // //       })
// // //       .from(materials)
// // //       .where(eq(materials.id, input.materialId))
// // //       .limit(1),
// // //     db
// // //       .select({ id: warehouses.id, name: warehouses.name })
// // //       .from(warehouses)
// // //       .where(eq(warehouses.id, input.warehouseId))
// // //       .limit(1),
// // //     db
// // //       .select({
// // //         quantity: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
// // //       })
// // //       .from(inventoryBalances)
// // //       .where(
// // //         and(
// // //           eq(inventoryBalances.materialId, input.materialId),
// // //           eq(inventoryBalances.warehouseId, input.warehouseId)
// // //         )
// // //       ),
// // //   ]);
// // //   if (!material || !warehouse) return null;
// // //   return {
// // //     materialId: material.id,
// // //     materialCode: material.code,
// // //     materialName: material.name,
// // //     unit: material.unit,
// // //     warehouseId: warehouse.id,
// // //     warehouseName: warehouse.name,
// // //     quantity: String(balance?.quantity ?? "0"),
// // //   };
// // // }

// // // export async function getMaterialWarehouseCostEstimate(input: {
// // //   materialId: number;
// // //   warehouseId: number;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   const [latestPurchase] = await db
// // //     .select({
// // //       unitPrice: memoItems.unitPrice,
// // //       memoNumber: memos.memoNumber,
// // //       memoDate: memos.memoDate,
// // //     })
// // //     .from(memoItems)
// // //     .innerJoin(memos, eq(memoItems.memoId, memos.id))
// // //     .where(
// // //       and(
// // //         eq(memoItems.materialId, input.materialId),
// // //         eq(memos.warehouseId, input.warehouseId),
// // //         eq(memos.type, "inbound"),
// // //         eq(memos.status, "approved"),
// // //         gt(memos.id, 0),
// // //         sql`${memoItems.unitPrice} IS NOT NULL`,
// // //         sql`(${memos.notes} IS NULL OR (${memos.notes} NOT LIKE '%إدخال مواد قديمة%' AND ${memos.notes} NOT LIKE '%إرجاع%' AND ${memos.notes} NOT LIKE '%مرتجع%'))`
// // //       )
// // //     )
// // //     .orderBy(desc(memos.memoDate), desc(memos.id), desc(memoItems.id))
// // //     .limit(1);
// // //   return latestPurchase ?? null;
// // // }

// // // export async function getMaterialCard(input: {
// // //   materialId: number;
// // //   materialIds?: number[];
// // //   warehouseId?: number;
// // //   warehouseIds?: number[];
// // //   partyId?: number | null;
// // // }) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   const materialIds = Array.from(
// // //     new Set([input.materialId, ...(input.materialIds ?? [])])
// // //   );
// // //   const hasLocationScope = input.warehouseId !== undefined || input.warehouseIds !== undefined;
// // //   const balanceWarehouseFilters = input.warehouseId !== undefined
// // //     ? [eq(inventoryBalances.warehouseId, input.warehouseId)]
// // //     : input.warehouseIds !== undefined
// // //       ? [inArray(inventoryBalances.warehouseId, input.warehouseIds)]
// // //       : [];
// // //   const movementWarehouseFilters = input.warehouseId !== undefined
// // //     ? [eq(stockMovements.warehouseId, input.warehouseId)]
// // //     : input.warehouseIds !== undefined
// // //       ? [inArray(stockMovements.warehouseId, input.warehouseIds)]
// // //       : [];
// // //   const balancePartyFilters = input.partyId !== undefined
// // //     ? [sql`${inventoryBalances.partyId} <=> ${input.partyId}`]
// // //     : [];
// // //   const movementPartyFilters = input.partyId !== undefined
// // //     ? [sql`${stockMovements.partyId} <=> ${input.partyId}`]
// // //     : [];
// // //   const balances = await db
// // //     .select({
// // //       id: inventoryBalances.id,
// // //       openingQuantity: inventoryBalances.openingQuantity,
// // //     })
// // //     .from(inventoryBalances)
// // //     .where(and(
// // //       inArray(inventoryBalances.materialId, materialIds),
// // //       ...balanceWarehouseFilters,
// // //       ...balancePartyFilters,
// // //     ));
// // //   const [material] = await db
// // //     .select({
// // //       code: materials.code,
// // //       name: materials.name,
// // //       description: materials.description,
// // //       unit: materials.unit,
// // //       minimumStock: materials.minimumStock,
// // //     })
// // //     .from(materials)
// // //     .where(eq(materials.id, input.materialId))
// // //     .limit(1);
// // //   if (!material) throw new Error("لم يُعثر على المادة المحددة.");
// // //   const movementFields = {
// // //     memoNumber: memos.memoNumber,
// // //     sourceMemoNumber: memos.sourceMemoNumber,
// // //     folderNumber: memos.folderNumber,
// // //     memoDate: memos.memoDate,
// // //     occurredAt: stockMovements.occurredAt,
// // //     movementType: stockMovements.movementType,
// // //     quantityIn: stockMovements.quantityIn,
// // //     quantityOut: stockMovements.quantityOut,
// // //     partyName: parties.name,
// // //     // ملاحظات البطاقة تخص بند المادة في المذكرة، لا ملاحظات رأس المذكرة أو تصنيفها.
// // //     // للبيانات القديمة التي لا تحمل memoItemId نبحث عن بند المذكرة نفسها.
// // //     notes: sql<string | null>`COALESCE(
// // //       NULLIF(${memoItems.notes}, ''),
// // //       NULLIF((
// // //         SELECT fallbackItem.notes
// // //         FROM memoItems AS fallbackItem
// // //         WHERE fallbackItem.memoId = ${stockMovements.memoId}
// // //           AND fallbackItem.materialId = ${stockMovements.materialId}
// // //           AND ${stockMovements.memoItemId} IS NULL
// // //           AND fallbackItem.notes IS NOT NULL
// // //           AND TRIM(fallbackItem.notes) <> ''
// // //         ORDER BY
// // //           CASE
// // //             WHEN fallbackItem.quantity = CASE
// // //               WHEN ${stockMovements.quantityIn} > 0 THEN ${stockMovements.quantityIn}
// // //               ELSE ${stockMovements.quantityOut}
// // //             END
// // //             THEN 0
// // //             ELSE 1
// // //           END,
// // //           fallbackItem.id
// // //         LIMIT 1
// // //       ), '')
// // //     )`,
// // //   };
// // //   const movementBase = [
// // //     inArray(stockMovements.materialId, materialIds),
// // //     ...movementWarehouseFilters,
// // //   ];
// // //   const scopedMovements = await db
// // //     .select(movementFields)
// // //     .from(stockMovements)
// // //     .leftJoin(memos, eq(stockMovements.memoId, memos.id))
// // //     .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
// // //     .leftJoin(parties, eq(stockMovements.partyId, parties.id))
// // //     .where(
// // //       and(...movementBase, ...movementPartyFilters)
// // //     )
// // //     .orderBy(stockMovements.occurredAt, stockMovements.id);
// // //   // بعض الأرصدة التاريخية لا تحمل الجهة نفسها الموجودة على حركة المذكرة؛ لا نترك بطاقة المادة فارغة عند وجود حركات صحيحة للمادة والمستودع.
// // //   const movements =
// // //     scopedMovements.length > 0
// // //       ? scopedMovements
// // //       : await db
// // //         .select(movementFields)
// // //         .from(stockMovements)
// // //         .leftJoin(memos, eq(stockMovements.memoId, memos.id))
// // //         .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
// // //         .leftJoin(parties, eq(stockMovements.partyId, parties.id))
// // //         .where(and(...movementBase))
// // //         .orderBy(stockMovements.occurredAt, stockMovements.id);
// // //   return {
// // //     cardNumber: hasLocationScope ? (balances[0]?.id ?? null) : null,
// // //     openingQuantity: String(
// // //       balances.reduce(
// // //         (total, balance) => total + Number(balance.openingQuantity ?? 0),
// // //         0
// // //       )
// // //     ),
// // //     ...material,
// // //     movements,
// // //   };
// // // }

// // // export const dbSql = sql;

// // // export async function deleteMemo(
// // //   id: number,
// // //   deletedBy: number,
// // //   actorRole?: string
// // // ) {
// // //   const db = await getDb();
// // //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// // //   return db.transaction(async tx => {
// // //     const [memo] = await tx
// // //       .select({
// // //         id: memos.id,
// // //         status: memos.status,
// // //         createdBy: memos.createdBy,
// // //         memoNumber: memos.memoNumber,
// // //       })
// // //       .from(memos)
// // //       .where(eq(memos.id, id))
// // //       .limit(1);
// // //     if (!memo) throw new Error("المذكرة غير موجودة.");
// // //     // الأدمن يحذف أي مذكرة مهما كانت حالتها (مع عكس حركات المخزون وتسجيل
// // //     // العملية في سجل الحركات). باقي الأدوار: المسودات فقط.
// // //     if (memo.status !== "draft" && actorRole !== "admin")
// // //       throw new Error(
// // //         "لا يمكن حذف مذكرة مرحّلة أو معتمدة إلا بحساب مدير؛ الحذف لغير المدير متاح للمسودات فقط حفاظًا على سلامة الرصيد والسجل التاريخي."
// // //       );
// // //     const movements = await tx
// // //       .select()
// // //       .from(stockMovements)
// // //       .where(eq(stockMovements.memoId, id))
// // //       .for("update");
// // //     for (const movement of movements) {
// // //       const [balance] = await tx
// // //         .select()
// // //         .from(inventoryBalances)
// // //         .where(
// // //           and(
// // //             eq(inventoryBalances.materialId, movement.materialId),
// // //             eq(inventoryBalances.warehouseId, movement.warehouseId),
// // //             movement.partyId === null
// // //               ? sql`${inventoryBalances.partyId} IS NULL`
// // //               : eq(inventoryBalances.partyId, movement.partyId)
// // //           )
// // //         )
// // //         .limit(1)
// // //         .for("update");
// // //       if (balance) {
// // //         await tx
// // //           .update(inventoryBalances)
// // //           .set({
// // //             onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
// // //           })
// // //           .where(eq(inventoryBalances.id, balance.id));
// // //       }
// // //     }
// // //     await tx.delete(stockMovements).where(eq(stockMovements.memoId, id));
// // //     await tx.delete(memoItems).where(eq(memoItems.memoId, id));
// // //     await tx
// // //       .delete(memoReconciliations)
// // //       .where(eq(memoReconciliations.memoId, id));
// // //     await tx.delete(memos).where(eq(memos.id, id));
// // //     await tx.insert(adminAuditLogs).values({
// // //       actorId: deletedBy,
// // //       action: "memo_deleted",
// // //       entityType: "memo",
// // //       entityId: id,
// // //       entityLabel: memo.memoNumber,
// // //       details: `حذف مذكرة بحالة ${memo.status} نهائيًا مع عكس ${movements.length} حركة مخزون على الأرصدة${actorRole === "admin" && memo.status !== "draft" ? " (حذف مدير لمذكرة مرحّلة)" : ""}.`,
// // //     });
// // //     return { success: true as const, deletedBy };
// // //   });
// // // }

// // // export async function listCoordinationIncoming(warehouseIds?: number[] | null) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const rows = await db
// // //     .select({
// // //       id: memos.id,
// // //       memoNumber: memos.memoNumber,
// // //       memoDate: memos.memoDate,
// // //       status: memos.status,
// // //       warehouseId: memos.warehouseId,
// // //       warehouseName: warehouses.name,
// // //       relatedMemoId: memos.relatedMemoId,
// // //       notes: memos.notes,
// // //     })
// // //     .from(memos)
// // //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// // //     .where(
// // //       and(
// // //         eq(memos.type, "inbound"),
// // //         eq(warehouses.name, "مستودع المنسقات"),
// // //         like(memos.notes, "إدخال تلقائي للمواد القديمة%")
// // //       )
// // //     )
// // //     .orderBy(desc(memos.memoDate), desc(memos.id));
// // //   if (!rows.length) return [];

// // //   const sourceIds = rows
// // //     .map(row => row.relatedMemoId)
// // //     .filter((id): id is number => id !== null && id > 0);
// // //   const sources = sourceIds.length
// // //     ? await db
// // //       .select({
// // //         id: memos.id,
// // //         memoNumber: memos.memoNumber,
// // //         warehouseId: memos.warehouseId,
// // //         warehouseName: warehouses.name,
// // //       })
// // //       .from(memos)
// // //       .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// // //       .where(inArray(memos.id, sourceIds))
// // //     : [];
// // //   const sourceById = new Map(sources.map(row => [row.id, row]));

// // //   return rows
// // //     .filter(row => {
// // //       const source = row.relatedMemoId
// // //         ? sourceById.get(row.relatedMemoId)
// // //         : undefined;
// // //       return (
// // //         source !== undefined &&
// // //         (warehouseIds == null || warehouseIds.includes(source.warehouseId))
// // //       );
// // //     })
// // //     .map(row => ({
// // //       ...row,
// // //       source: row.relatedMemoId
// // //         ? sourceById.get(row.relatedMemoId) ?? null
// // //         : null,
// // //     }));
// // // }

// // // export async function listFinanceReconciliationSummary(warehouseIds?: number[] | null) {
// // //   const db = await getDb();
// // //   if (!db) return [];
// // //   const conditions = warehouseIds?.length
// // //     ? [inArray(memos.warehouseId, warehouseIds)]
// // //     : [];
// // //   return db
// // //     .select({
// // //       reconciliationId: memoReconciliations.id,
// // //       status: memoReconciliations.status,
// // //       differenceAmount: memoReconciliations.differenceAmount,
// // //       matchedAt: memoReconciliations.matchedAt,
// // //       memoId: memos.id,
// // //       memoNumber: memos.memoNumber,
// // //       sourceMemoNumber: memos.sourceMemoNumber,
// // //       memoDate: memos.memoDate,
// // //       invoiceNumber: memos.invoiceNumber,
// // //       warehouseId: memos.warehouseId,
// // //       warehouseName: warehouses.name,
// // //       financialEntryId: financialEntries.id,
// // //       entryNumber: financialEntries.entryNumber,
// // //       disbursementNumber: financialEntries.disbursementNumber,
// // //       receiptMemoNumber: financialEntries.receiptMemoNumber,
// // //       financialAmount: financialEntries.amount,
// // //     })
// // //     .from(memoReconciliations)
// // //     .innerJoin(memos, eq(memoReconciliations.memoId, memos.id))
// // //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// // //     .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
// // //     .where(conditions.length ? and(...conditions) : undefined)
// // //     .orderBy(desc(memoReconciliations.matchedAt), desc(memoReconciliations.id));
// // // }



// // import { randomUUID } from "node:crypto";
// // import {
// //   and,
// //   count,
// //   desc,
// //   eq,
// //   gt,
// //   gte,
// //   inArray,
// //   like,
// //   lt,
// //   lte,
// //   or,
// //   sql,
// // } from "drizzle-orm";
// // import { drizzle } from "drizzle-orm/mysql2";
// // import {
// //   InsertUser,
// //   adminAuditLogs,
// //   financialEntries,
// //   colleges,
// //   inventoryBalances,
// //   materials,
// //   memoItems,
// //   memos,
// //   memoReconciliations,
// //   parties,
// //   stockMovements,
// //   users,
// //   userWarehouses,
// //   warehouses,
// // } from "../drizzle/schema";
// // import {
// //   MEMOS_PER_FOLDER,
// //   memoPageCount,
// //   memoSerialRangeFits,
// //   memoSerialRangesOverlap,
// //   nextAvailableMemoSerial,
// // } from "../shared/memoSerial";
// // import { classifyMemo } from "../shared/memoClassification";
// // import { ENV } from "./_core/env";
// // import {
// //   groupMaterialsByCode,
// //   mergeInventoryRowsByMaterialCode,
// // } from "./materialIdentity";
// // import { hashLocalPassword, isValidUsername, normalizeUsername } from "./localAuth";
// // import { assertRoleChangeAllowed } from "./userRoles";
// // let _db: ReturnType<typeof drizzle> | null = null;
// // export async function getDb() {
// //   if (!_db && process.env.DATABASE_URL) {
// //     try {
// //       _db = drizzle(process.env.DATABASE_URL);
// //     } catch (error) {
// //       console.warn("[Database] Failed to connect:", error);
// //       _db = null;
// //     }
// //   }
// //   return _db;
// // }

// // export async function upsertUser(user: InsertUser): Promise<void> {
// //   if (!user.openId) throw new Error("User openId is required for upsert");
// //   const db = await getDb();
// //   if (!db) return;

// //   const [existing] = await db
// //     .select({ id: users.id, name: users.name })
// //     .from(users)
// //     .where(eq(users.openId, user.openId))
// //     .limit(1);
// //   const incomingName = typeof user.name === "string" ? user.name.trim() : "";
// //   const safeName = incomingName || existing?.name?.trim() || "";
// //   if (!safeName) throw new Error("لا يمكن حفظ المستخدم لأن اسمه غير متوفر.");

// //   const values: InsertUser = {
// //     openId: user.openId,
// //     name: safeName,
// //     lastSignedIn: new Date(),
// //   };
// //   const updateSet: Record<string, unknown> = {
// //     name: safeName,
// //     lastSignedIn: new Date(),
// //   };
// //   for (const field of ["email", "loginMethod"] as const) {
// //     if (user[field] !== undefined) {
// //       values[field] = user[field] ?? null;
// //       updateSet[field] = user[field] ?? null;
// //     }
// //   }
// //   if (user.role !== undefined) {
// //     values.role = user.role;
// //     updateSet.role = user.role;
// //   } else if (user.openId === ENV.ownerOpenId) {
// //     values.role = "admin";
// //     updateSet.role = "admin";
// //   }

// //   await db
// //     .insert(users)
// //     .values(values)
// //     .onDuplicateKeyUpdate({ set: updateSet });
// // }

// // export async function getUserByOpenId(openId: string) {
// //   const db = await getDb();
// //   if (!db) return undefined;
// //   const result = await db
// //     .select({
// //       id: users.id,
// //       openId: users.openId,
// //       name: users.name,
// //       email: users.email,
// //       username: users.username,
// //       authVersion: users.authVersion,
// //       loginMethod: users.loginMethod,
// //       role: users.role,
// //       createdAt: users.createdAt,
// //       updatedAt: users.updatedAt,
// //       lastSignedIn: users.lastSignedIn,
// //     })
// //     .from(users)
// //     .where(eq(users.openId, openId))
// //     .limit(1);
// //   return result[0];
// // }

// // /** تحديث آخر دخول للمستخدم الموجود فقط؛ لا ينشئ سجلاً جديداً. */
// // export async function touchUserLastSignedIn(openId: string) {
// //   const db = await getDb();
// //   if (!db) return;
// //   await db
// //     .update(users)
// //     .set({ lastSignedIn: new Date() })
// //     .where(eq(users.openId, openId));
// // }

// // export async function getUserById(id: number) {
// //   const db = await getDb();
// //   if (!db) return undefined;
// //   const result = await db
// //     .select({
// //       id: users.id,
// //       openId: users.openId,
// //       name: users.name,
// //       email: users.email,
// //       username: users.username,
// //       authVersion: users.authVersion,
// //       loginMethod: users.loginMethod,
// //       role: users.role,
// //       createdAt: users.createdAt,
// //       updatedAt: users.updatedAt,
// //       lastSignedIn: users.lastSignedIn,
// //     })
// //     .from(users)
// //     .where(eq(users.id, id))
// //     .limit(1);
// //   return result[0];
// // }

// // export async function getUserCredentialByUsername(username: string) {
// //   const db = await getDb();
// //   if (!db) return undefined;
// //   const [result] = await db
// //     .select({
// //       id: users.id,
// //       openId: users.openId,
// //       name: users.name,
// //       role: users.role,
// //       username: users.username,
// //       passwordHash: users.passwordHash,
// //       authVersion: users.authVersion,
// //     })
// //     .from(users)
// //     .where(eq(users.username, normalizeUsername(username)))
// //     .limit(1);
// //   return result;
// // }

// // export async function getWarehouseById(id: number) {
// //   const db = await getDb();
// //   if (!db) return undefined;
// //   const result = await db
// //     .select({
// //       id: warehouses.id,
// //       code: warehouses.code,
// //       name: warehouses.name,
// //       isActive: warehouses.isActive,
// //     })
// //     .from(warehouses)
// //     .where(eq(warehouses.id, id))
// //     .limit(1);
// //   return result[0];
// // }

// // export async function listUsers() {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const userRows = await db
// //     .select({
// //       id: users.id,
// //       name: users.name,
// //       email: users.email,
// //       username: users.username,
// //       hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
// //       loginMethod: users.loginMethod,
// //       role: users.role,
// //       createdAt: users.createdAt,
// //       lastSignedIn: users.lastSignedIn,
// //     })
// //     .from(users)
// //     .orderBy(desc(users.lastSignedIn), desc(users.id));
// //   const assignments = await db
// //     .select({
// //       userId: userWarehouses.userId,
// //       warehouseId: warehouses.id,
// //       warehouseName: warehouses.name,
// //       isActive: warehouses.isActive,
// //     })
// //     .from(userWarehouses)
// //     .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
// //     .orderBy(warehouses.name);
// //   const byUser = new Map<number, typeof assignments>();
// //   for (const assignment of assignments) {
// //     const userAssignments = byUser.get(assignment.userId) ?? [];
// //     userAssignments.push(assignment);
// //     byUser.set(assignment.userId, userAssignments);
// //   }
// //   return userRows.map(row => {
// //     const userAssignments = byUser.get(row.id) ?? [];
// //     const lastAssignment = userAssignments[userAssignments.length - 1];
// //     return {
// //       ...row,
// //       warehouseIds: userAssignments.map(assignment => assignment.warehouseId),
// //       warehouseNames: userAssignments.map(assignment =>
// //         assignment.isActive ? assignment.warehouseName : `${assignment.warehouseName} (غير نشط)`
// //       ),
// //       warehouseId: lastAssignment?.warehouseId ?? null,
// //       warehouseName: userAssignments.map(assignment => assignment.warehouseName).join("، ") || null,
// //     };
// //   });
// // }

// // export async function listUserWarehouses(userId: number) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   return db
// //     .select({
// //       id: warehouses.id,
// //       code: warehouses.code,
// //       name: warehouses.name,
// //       isActive: warehouses.isActive,
// //     })
// //     .from(userWarehouses)
// //     .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
// //     .where(and(eq(userWarehouses.userId, userId), eq(warehouses.isActive, true)))
// //     .orderBy(warehouses.name);
// // }

// // export async function createLocalUser(input: {
// //   name: string;
// //   email?: string;
// //   username: string;
// //   password: string;
// //   role: import("../drizzle/schema").WarehouseRole;
// //   warehouseIds: number[];
// //   actorId: number;
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   if (!isValidUsername(input.username))
// //     throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
// //   const username = normalizeUsername(input.username);
// //   const warehouseIds = Array.from(new Set(input.warehouseIds));
// //   if (input.role !== "admin" && warehouseIds.length === 0)
// //     throw new Error("يجب إسناد مستودع واحد على الأقل لهذا الدور.");
// //   const assignedWarehouses = warehouseIds.length
// //     ? await db
// //       .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
// //       .from(warehouses)
// //       .where(inArray(warehouses.id, warehouseIds))
// //     : [];
// //   if (
// //     assignedWarehouses.length !== warehouseIds.length ||
// //     assignedWarehouses.some(warehouse => !warehouse.isActive)
// //   ) {
// //     throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
// //   }
// //   const normalizedEmail = input.email?.trim() || null;
// //   if (normalizedEmail) {
// //     const [existing] = await db
// //       .select({ id: users.id })
// //       .from(users)
// //       .where(eq(users.email, normalizedEmail))
// //       .limit(1);
// //     if (existing) throw new Error("يوجد مستخدم بهذا البريد الإلكتروني.");
// //   }
// //   const [existingUsername] = await db
// //     .select({ id: users.id })
// //     .from(users)
// //     .where(eq(users.username, username))
// //     .limit(1);
// //   if (existingUsername) throw new Error("اسم المستخدم مستخدم مسبقًا.");
// //   const passwordHash = await hashLocalPassword(input.password);
// //   return db.transaction(async tx => {
// //     const result = await tx.insert(users).values({
// //       openId: `local-${randomUUID()}`,
// //       name: input.name.trim(),
// //       email: normalizedEmail,
// //       username,
// //       passwordHash,
// //       loginMethod: "local",
// //       role: input.role,
// //     });
// //     const id = Number(result[0].insertId);
// //     if (warehouseIds.length) {
// //       await tx.insert(userWarehouses).values(
// //         warehouseIds.map(warehouseId => ({
// //           userId: id,
// //           warehouseId,
// //           assignedBy: input.actorId,
// //           assignedAt: new Date(),
// //         }))
// //       );
// //     }
// //     await writeAdminAudit(tx, {
// //       actorId: input.actorId,
// //       action: "user_created",
// //       entityType: "user",
// //       entityId: id,
// //       entityLabel: input.name.trim() || username,
// //       details: `إضافة حساب محلي ${username} بالدور ${input.role} وإسناد المستودعات: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "جميع المستودعات (مدير)"}.`,
// //     });
// //     return { success: true as const, id };
// //   });
// // }

// // export async function updateUserAccess(input: {
// //   id: number;
// //   username: string;
// //   password?: string;
// //   role: import("../drizzle/schema").WarehouseRole;
// //   warehouseIds: number[];
// //   actorId: number;
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   if (!isValidUsername(input.username))
// //     throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
// //   const username = normalizeUsername(input.username);
// //   const warehouseIds = Array.from(new Set(input.warehouseIds));
// //   const [target] = await db
// //     .select({
// //       id: users.id,
// //       openId: users.openId,
// //       name: users.name,
// //       role: users.role,
// //       username: users.username,
// //       loginMethod: users.loginMethod,
// //       hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
// //     })
// //     .from(users)
// //     .where(eq(users.id, input.id))
// //     .limit(1);
// //   if (!target) throw new Error("المستخدم غير موجود.");

// //   const currentAssignments = await db
// //     .select({ warehouseId: userWarehouses.warehouseId })
// //     .from(userWarehouses)
// //     .where(eq(userWarehouses.userId, input.id));
// //   const currentIds = currentAssignments.map(row => row.warehouseId).sort((a, b) => a - b);
// //   const nextIds = [...warehouseIds].sort((a, b) => a - b);
// //   const assignmentsChanged =
// //     currentIds.length !== nextIds.length ||
// //     currentIds.some((warehouseId, index) => warehouseId !== nextIds[index]);

// //   if (input.actorId === target.id) {
// //     if (input.role !== target.role || assignmentsChanged) {
// //       throw new Error("لا يمكنك تغيير دورك أو إسناداتك بنفسك؛ اطلب ذلك من مدير آخر.");
// //     }
// //   } else {
// //     assertRoleChangeAllowed({
// //       actorId: input.actorId,
// //       targetId: target.id,
// //       targetOpenId: target.openId,
// //       ownerOpenId: ENV.ownerOpenId,
// //       role: input.role,
// //     });
// //   }

// //   const assignedWarehouses = warehouseIds.length
// //     ? await db
// //       .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
// //       .from(warehouses)
// //       .where(inArray(warehouses.id, warehouseIds))
// //     : [];
// //   if (
// //     (assignmentsChanged && assignedWarehouses.length !== warehouseIds.length) ||
// //     (assignmentsChanged && assignedWarehouses.some(warehouse => !warehouse.isActive))
// //   ) {
// //     throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
// //   }
// //   if (
// //     input.role !== "admin" &&
// //     (warehouseIds.length === 0 || !assignedWarehouses.some(warehouse => warehouse.isActive))
// //   ) {
// //     throw new Error("يجب إسناد مستودع نشط واحد على الأقل لهذا الدور.");
// //   }
// //   const [usernameOwner] = await db
// //     .select({ id: users.id })
// //     .from(users)
// //     .where(eq(users.username, username))
// //     .limit(1);
// //   if (usernameOwner && usernameOwner.id !== target.id)
// //     throw new Error("اسم المستخدم مستخدم مسبقًا.");

// //   const passwordHash = input.password
// //     ? await hashLocalPassword(input.password)
// //     : undefined;
// //   await db.transaction(async tx => {
// //     await tx
// //       .update(users)
// //       .set({
// //         username,
// //         role: input.role,
// //         loginMethod:
// //           passwordHash || target.hasLocalPassword ? "local" : target.loginMethod,
// //         ...(passwordHash
// //           ? {
// //             passwordHash,
// //             authVersion: sql`${users.authVersion} + 1`,
// //           }
// //           : {}),
// //       })
// //       .where(eq(users.id, input.id));

// //     if (assignmentsChanged) {
// //       await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
// //       if (warehouseIds.length) {
// //         await tx.insert(userWarehouses).values(
// //           warehouseIds.map(warehouseId => ({
// //             userId: input.id,
// //             warehouseId,
// //             assignedBy: input.actorId,
// //             assignedAt: new Date(),
// //           }))
// //         );
// //       }
// //     }

// //     const details = [
// //       `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
// //       `المستودعات الجديدة: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "لا يوجد (مدير يرى الجميع)"}`,
// //       passwordHash ? "تم تعيين/إعادة تعيين كلمة مرور محلية." : "لم تتغير كلمة المرور.",
// //     ].join("؛ ");
// //     await writeAdminAudit(tx, {
// //       actorId: input.actorId,
// //       action: "user_role_changed",
// //       entityType: "user",
// //       entityId: target.id,
// //       entityLabel: target.name ?? username,
// //       details,
// //     });
// //   });
// //   return { success: true, passwordChanged: Boolean(passwordHash) } as const;
// // }

// // export async function updateUserRole(input: {
// //   id: number;
// //   role: import("../drizzle/schema").WarehouseRole;
// //   actorId: number;
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   const [target] = await db
// //     .select({
// //       id: users.id,
// //       openId: users.openId,
// //       name: users.name,
// //       role: users.role,
// //     })
// //     .from(users)
// //     .where(eq(users.id, input.id))
// //     .limit(1);
// //   if (!target) throw new Error("المستخدم غير موجود.");
// //   assertRoleChangeAllowed({
// //     actorId: input.actorId,
// //     targetId: target.id,
// //     targetOpenId: target.openId,
// //     ownerOpenId: ENV.ownerOpenId,
// //     role: input.role,
// //   });
// //   await db.transaction(async tx => {
// //     await tx
// //       .update(users)
// //       .set({ role: input.role })
// //       .where(eq(users.id, input.id));
// //     await tx.insert(adminAuditLogs).values({
// //       actorId: input.actorId,
// //       action: "user_role_changed",
// //       entityType: "user",
// //       entityId: target.id,
// //       entityLabel: target.name ?? `#${target.id}`,
// //       details: `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
// //     });
// //   });
// //   return { success: true } as const;
// // }

// // export async function updateUserWarehouse(input: {
// //   id: number;
// //   warehouseId: number;
// //   actorId: number;
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   const warehouse = await getWarehouseById(input.warehouseId);
// //   if (!warehouse || !warehouse.isActive) {
// //     throw new Error("المستودع المحدد غير موجود أو غير نشط.");
// //   }
// //   const [target] = await db
// //     .select({ id: users.id, openId: users.openId, name: users.name })
// //     .from(users)
// //     .where(eq(users.id, input.id))
// //     .limit(1);
// //   if (!target) throw new Error("المستخدم غير موجود.");

// //   await db.transaction(async tx => {
// //     await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
// //     await tx.insert(userWarehouses).values({
// //       userId: input.id,
// //       warehouseId: input.warehouseId,
// //       assignedBy: input.actorId,
// //       assignedAt: new Date(),
// //     });
// //     await tx.insert(adminAuditLogs).values({
// //       actorId: input.actorId,
// //       action: "user_role_changed",
// //       entityType: "user",
// //       entityId: target.id,
// //       entityLabel: target.name ?? `#${target.id}`,
// //       details: `تغيير المستودع المسند إلى: ${warehouse.name} (#${warehouse.id}).`,
// //     });
// //   });
// //   return { success: true } as const;
// // }

// // export async function listAdminAuditLogs(limit = 200) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   return db
// //     .select({
// //       id: adminAuditLogs.id,
// //       action: adminAuditLogs.action,
// //       entityType: adminAuditLogs.entityType,
// //       entityId: adminAuditLogs.entityId,
// //       entityLabel: adminAuditLogs.entityLabel,
// //       details: adminAuditLogs.details,
// //       createdAt: adminAuditLogs.createdAt,
// //       actorId: users.id,
// //       actorName: users.name,
// //     })
// //     .from(adminAuditLogs)
// //     .innerJoin(users, eq(adminAuditLogs.actorId, users.id))
// //     .orderBy(desc(adminAuditLogs.createdAt), desc(adminAuditLogs.id))
// //     .limit(limit);
// // }

// // type AdminAuditInput = {
// //   actorId: number;
// //   action: string;
// //   entityType: string;
// //   entityId: number;
// //   entityLabel: string;
// //   details: string;
// // };
// // async function writeAdminAudit(tx: any, input: AdminAuditInput) {
// //   await tx.insert(adminAuditLogs).values(input);
// // }

// // export async function getWarehouseStatistics(
// //   input: {
// //     fromDate?: Date;
// //     toDate?: Date;
// //     allowedWarehouseIds?: number[] | null;
// //   } = {}
// // ) {
// //   const allowedWarehouseIds = input.allowedWarehouseIds ?? null;
// //   if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
// //     return {
// //       topRequested: [],
// //       topConsumers: [],
// //       peakMonths: [],
// //       coordinationDamage: [],
// //       criticalMaterials: [],
// //     };
// //   const db = await getDb();
// //   if (!db)
// //     return {
// //       topRequested: [],
// //       topConsumers: [],
// //       peakMonths: [],
// //       coordinationDamage: [],
// //       criticalMaterials: [],
// //     };
// //   const dateConditions = [
// //     ...(input.fromDate ? [gte(memos.memoDate, input.fromDate)] : []),
// //     ...(input.toDate ? [lte(memos.memoDate, input.toDate)] : []),
// //     ...(allowedWarehouseIds
// //       ? [inArray(memos.warehouseId, allowedWarehouseIds)]
// //       : []),
// //   ];
// //   const [outboundRows, inboundRows, balanceRows, movementRows] =
// //     await Promise.all([
// //       db
// //         .select({
// //           memoId: memos.id,
// //           memoDate: memos.memoDate,
// //           partyId: memos.partyId,
// //           partyName: parties.name,
// //           materialId: materials.id,
// //           code: materials.code,
// //           name: materials.name,
// //           unit: materials.unit,
// //           quantity: memoItems.quantity,
// //           notes: memos.notes,
// //         })
// //         .from(memoItems)
// //         .innerJoin(memos, eq(memoItems.memoId, memos.id))
// //         .innerJoin(materials, eq(memoItems.materialId, materials.id))
// //         .leftJoin(parties, eq(memos.partyId, parties.id))
// //         .where(
// //           and(
// //             eq(memos.type, "outbound"),
// //             eq(memos.status, "approved"),
// //             ...dateConditions
// //           )
// //         )
// //         .limit(50_000),
// //       db
// //         .select({
// //           memoId: memos.id,
// //           memoDate: memos.memoDate,
// //           materialId: materials.id,
// //           quantity: memoItems.quantity,
// //         })
// //         .from(memoItems)
// //         .innerJoin(memos, eq(memoItems.memoId, memos.id))
// //         .innerJoin(materials, eq(memoItems.materialId, materials.id))
// //         .where(
// //           and(
// //             eq(memos.type, "inbound"),
// //             eq(memos.status, "approved"),
// //             ...dateConditions
// //           )
// //         )
// //         .limit(100_000),
// //       db
// //         .select({
// //           materialId: materials.id,
// //           code: materials.code,
// //           name: materials.name,
// //           unit: materials.unit,
// //           minimumStock: materials.minimumStock,
// //           balance: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
// //         })
// //         .from(materials)
// //         .leftJoin(
// //           inventoryBalances,
// //           allowedWarehouseIds
// //             ? and(
// //                 eq(inventoryBalances.materialId, materials.id),
// //                 inArray(inventoryBalances.warehouseId, allowedWarehouseIds)
// //               )
// //             : eq(inventoryBalances.materialId, materials.id)
// //         )
// //         .where(eq(materials.isActive, true))
// //         .groupBy(
// //           materials.id,
// //           materials.code,
// //           materials.name,
// //           materials.unit,
// //           materials.minimumStock
// //         ),
// //       db
// //         .select({ materialId: stockMovements.materialId })
// //         .from(stockMovements)
// //         .where(
// //           allowedWarehouseIds
// //             ? inArray(stockMovements.warehouseId, allowedWarehouseIds)
// //             : undefined
// //         )
// //         .limit(100_000),
// //     ]);
// //   const isCoordinationOrDamage = (notes: string | null) =>
// //     /تركيب|تنسيق|تلف|عطل|إتلاف/.test(notes ?? "");
// //   const deliveryRows = outboundRows.filter(
// //     row => !isCoordinationOrDamage(row.notes)
// //   );
// //   const aggregateMaterial = (rows: typeof outboundRows) => {
// //     const map = new Map<
// //       number,
// //       {
// //         materialId: number;
// //         code: string;
// //         name: string;
// //         unit: string;
// //         quantity: number;
// //         memoCount: number;
// //       }
// //     >();
// //     for (const row of rows) {
// //       const current = map.get(row.materialId) ?? {
// //         materialId: row.materialId,
// //         code: row.code,
// //         name: row.name,
// //         unit: row.unit,
// //         quantity: 0,
// //         memoCount: 0,
// //       };
// //       current.quantity += Number(row.quantity ?? 0);
// //       current.memoCount += 1;
// //       map.set(row.materialId, current);
// //     }
// //     return Array.from(map.values()).sort(
// //       (a, b) => b.quantity - a.quantity || b.memoCount - a.memoCount
// //     );
// //   };
// //   const consumerMap = new Map<
// //     number,
// //     {
// //       partyId: number | null;
// //       name: string | null;
// //       quantity: number;
// //       memoIds: Set<number>;
// //     }
// //   >();
// //   for (const row of deliveryRows) {
// //     const key = row.partyId ?? 0;
// //     const current = consumerMap.get(key) ?? {
// //       partyId: row.partyId,
// //       name: row.partyName,
// //       quantity: 0,
// //       memoIds: new Set<number>(),
// //     };
// //     current.quantity += Number(row.quantity ?? 0);
// //     current.memoIds.add(row.memoId);
// //     consumerMap.set(key, current);
// //   }
// //   const monthMap = new Map<
// //     string,
// //     { month: string; inbound: number; outbound: number; total: number }
// //   >();
// //   const addMonth = (
// //     date: Date | string,
// //     kind: "inbound" | "outbound",
// //     quantity: number
// //   ) => {
// //     const d = new Date(date);
// //     const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
// //     const current = monthMap.get(month) ?? {
// //       month,
// //       inbound: 0,
// //       outbound: 0,
// //       total: 0,
// //     };
// //     current[kind] += quantity;
// //     current.total += quantity;
// //     monthMap.set(month, current);
// //   };
// //   for (const row of inboundRows)
// //     addMonth(row.memoDate, "inbound", Number(row.quantity ?? 0));
// //   for (const row of deliveryRows)
// //     addMonth(row.memoDate, "outbound", Number(row.quantity ?? 0));
// //   const movementMaterialIds = new Set(movementRows.map(row => row.materialId));
// //   const periodMaterialIds = new Set([
// //     ...outboundRows.map(row => row.materialId),
// //     ...inboundRows.map(row => row.materialId),
// //   ]);
// //   const criticalMaterials = balanceRows
// //     .map(row => ({
// //       materialId: row.materialId,
// //       code: row.code,
// //       name: row.name,
// //       balance: Number(row.balance ?? 0),
// //       minimumStock: Number(row.minimumStock ?? 0),
// //       isCritical: Number(row.balance ?? 0) <= Number(row.minimumStock ?? 0),
// //       isStagnant: !movementMaterialIds.has(row.materialId),
// //     }))
// //     .filter(
// //       row =>
// //         ((!input.fromDate && !input.toDate) ||
// //           periodMaterialIds.has(row.materialId)) &&
// //         (row.isCritical || row.isStagnant) &&
// //         row.balance > 0
// //     )
// //     .sort(
// //       (a, b) =>
// //         Number(b.isCritical) - Number(a.isCritical) || a.balance - b.balance
// //     )
// //     .slice(0, 20);
// //   return {
// //     topRequested: aggregateMaterial(deliveryRows).slice(0, 5),
// //     topConsumers: Array.from(consumerMap.values())
// //       .map(row => ({
// //         partyId: row.partyId,
// //         name: row.name,
// //         quantity: row.quantity,
// //         memoCount: row.memoIds.size,
// //       }))
// //       .sort((a, b) => b.quantity - a.quantity),
// //     peakMonths: Array.from(monthMap.values())
// //       .sort((a, b) => b.total - a.total)
// //       .slice(0, 12),
// //     coordinationDamage: aggregateMaterial(
// //       outboundRows.filter(row => isCoordinationOrDamage(row.notes))
// //     ).slice(0, 10),
// //     criticalMaterials,
// //   };
// // }

// // export async function getDeliveredQuantityStatistics(
// //   input: {
// //     partyId?: number;
// //     materialId?: number;
// //     fromDate?: Date;
// //     toDate?: Date;
// //     allowedWarehouseIds?: number[] | null;
// //   } = {}
// // ) {
// //   if (input.allowedWarehouseIds && input.allowedWarehouseIds.length === 0)
// //     return { quantity: 0, memoCount: 0, itemCount: 0 };
// //   const db = await getDb();
// //   if (!db) return { quantity: 0, memoCount: 0, itemCount: 0 };
// //   const conditions = [eq(memos.type, "outbound"), eq(memos.status, "approved")];
// //   if (input.partyId) conditions.push(eq(memos.partyId, input.partyId));
// //   if (input.materialId)
// //     conditions.push(eq(memoItems.materialId, input.materialId));
// //   if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
// //   if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
// //   if (input.allowedWarehouseIds)
// //     conditions.push(inArray(memos.warehouseId, input.allowedWarehouseIds));
// //   const rows = await db
// //     .select({ memoId: memos.id, quantity: memoItems.quantity })
// //     .from(memoItems)
// //     .innerJoin(memos, eq(memoItems.memoId, memos.id))
// //     .where(and(...conditions))
// //     .limit(50_000);
// //   return {
// //     quantity: rows.reduce((total, row) => total + Number(row.quantity ?? 0), 0),
// //     memoCount: new Set(rows.map(row => row.memoId)).size,
// //     itemCount: rows.length,
// //   };
// // }
// // export async function getWarehouseDashboard(
// //   allowedWarehouseIds?: number[] | null
// // ) {
// //   const scoped = allowedWarehouseIds ?? null;
// //   const db = await getDb();
// //   if (!db) {
// //     return {
// //       available: false,
// //       materialCount: 0,
// //       balanceCount: 0,
// //       lowStockCount: 0,
// //       latestMemos: [],
// //       lowStock: [],
// //     };
// //   }

// //   const [
// //     materialTotal,
// //     warehouseTotal,
// //     balanceTotal,
// //     memoTotal,
// //     lowStockTotal,
// //     latestMemos,
// //     lowStock,
// //     mostUsedMaterials,
// //   ] = await Promise.all([
// //     db.select({ value: count() }).from(materials),
// //     scoped
// //       ? db
// //           .select({ value: count() })
// //           .from(warehouses)
// //           .where(inArray(warehouses.id, scoped))
// //       : db.select({ value: count() }).from(warehouses),
// //     scoped
// //       ? db
// //           .select({ value: count() })
// //           .from(inventoryBalances)
// //           .where(inArray(inventoryBalances.warehouseId, scoped))
// //       : db.select({ value: count() }).from(inventoryBalances),
// //     scoped
// //       ? db
// //           .select({ value: count() })
// //           .from(memos)
// //           .where(inArray(memos.warehouseId, scoped))
// //       : db.select({ value: count() }).from(memos),
// //     db
// //       .select({ value: count() })
// //       .from(materials)
// //       .innerJoin(
// //         inventoryBalances,
// //         eq(inventoryBalances.materialId, materials.id)
// //       )
// //       .where(
// //         scoped
// //           ? and(
// //               lt(inventoryBalances.onHandQuantity, materials.minimumStock),
// //               inArray(inventoryBalances.warehouseId, scoped)
// //             )
// //           : lt(inventoryBalances.onHandQuantity, materials.minimumStock)
// //       ),
// //     db
// //       .select({
// //         id: memos.id,
// //         memoNumber: memos.memoNumber,
// //         sourceMemoNumber: memos.sourceMemoNumber,
// //         type: memos.type,
// //         status: memos.status,
// //         memoDate: memos.memoDate,
// //         partyName: parties.name,
// //       })
// //       .from(memos)
// //       .leftJoin(parties, eq(memos.partyId, parties.id))
// //       .where(scoped ? inArray(memos.warehouseId, scoped) : undefined)
// //       .orderBy(desc(memos.memoDate))
// //       .limit(6),
// //     db
// //       .select({
// //         id: materials.id,
// //         code: materials.code,
// //         name: materials.name,
// //         unit: materials.unit,
// //         balance: inventoryBalances.onHandQuantity,
// //         minimumStock: materials.minimumStock,
// //       })
// //       .from(inventoryBalances)
// //       .innerJoin(materials, eq(inventoryBalances.materialId, materials.id))
// //       .where(
// //         and(
// //           eq(materials.isActive, true),
// //           lt(inventoryBalances.onHandQuantity, materials.minimumStock),
// //           ...(scoped
// //             ? [inArray(inventoryBalances.warehouseId, scoped)]
// //             : [])
// //         )
// //       )
// //       .limit(8),
// //     db
// //       .select({
// //         id: materials.id,
// //         code: materials.code,
// //         name: materials.name,
// //         unit: materials.unit,
// //         usageQuantity: sql<string>`coalesce(sum(${stockMovements.quantityOut}), 0)`,
// //         movementCount: count(stockMovements.id),
// //       })
// //       .from(stockMovements)
// //       .innerJoin(materials, eq(stockMovements.materialId, materials.id))
// //       .where(
// //         and(
// //           eq(materials.isActive, true),
// //           gt(stockMovements.quantityOut, "0"),
// //           ...(scoped ? [inArray(stockMovements.warehouseId, scoped)] : [])
// //         )
// //       )
// //       .groupBy(materials.id, materials.code, materials.name, materials.unit)
// //       .orderBy(
// //         desc(sql`sum(${stockMovements.quantityOut})`),
// //         desc(count(stockMovements.id))
// //       )
// //       .limit(8)
// //       .catch(error => {
// //         console.error("تعذر تحميل أكثر المواد استخدامًا في لوحة التحكم:", error);
// //         return [];
// //       }),
// //   ]);

// //   return {
// //     available: true,
// //     materialCount: materialTotal[0]?.value ?? 0,
// //     warehouseCount: warehouseTotal[0]?.value ?? 0,
// //     balanceCount: balanceTotal[0]?.value ?? 0,
// //     memoCount: memoTotal[0]?.value ?? 0,
// //     lowStockCount: lowStockTotal[0]?.value ?? 0,
// //     latestMemos,
// //     lowStock,
// //     mostUsedMaterials,
// //   };
// // }

// // export async function listMaterials(
// //   search = "",
// //   limit = 60,
// //   warehouseId?: number,
// //   allowedWarehouseIds?: number[] | null
// // ) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const columns = {
// //     id: materials.id,
// //     code: materials.code,
// //     name: materials.name,
// //     description: materials.description,
// //     unit: materials.unit,
// //     barcode: materials.barcode,
// //     minimumStock: materials.minimumStock,
// //     isActive: materials.isActive,
// //   };
// //   const query = search.trim();
// //   const materialRows = query
// //     ? await db
// //       .select(columns)
// //       .from(materials)
// //       .where(
// //         or(
// //           like(materials.code, `%${query}%`),
// //           like(materials.name, `%${query}%`),
// //           like(materials.barcode, `%${query}%`)
// //         )
// //       )
// //       .limit(limit)
// //     : await db.select(columns).from(materials).limit(limit);
// //   if (!materialRows.length) return [];

// //   const balanceRows = await db
// //     .select({
// //       materialId: inventoryBalances.materialId,
// //       onHandQuantity: inventoryBalances.onHandQuantity,
// //     })
// //     .from(inventoryBalances)
// //     .where(and(
// //       inArray(
// //         inventoryBalances.materialId,
// //         materialRows.map(row => row.id)
// //       ),
// //       ...(warehouseId
// //         ? [eq(inventoryBalances.warehouseId, warehouseId)]
// //         : allowedWarehouseIds
// //           ? [inArray(inventoryBalances.warehouseId, allowedWarehouseIds)]
// //           : [])
// //     ));
// //   const currentQuantities = new Map<number, number>();
// //   for (const balance of balanceRows) {
// //     currentQuantities.set(
// //       balance.materialId,
// //       (currentQuantities.get(balance.materialId) ?? 0) +
// //       Number(balance.onHandQuantity ?? 0)
// //     );
// //   }
// //   return materialRows.map(material => ({
// //     ...material,
// //     currentQuantity: String(currentQuantities.get(material.id) ?? 0),
// //   }));
// // }

// // export async function listMaterialsPage(search = "", page = 1, pageSize = 20) {
// //   const db = await getDb();
// //   const safePage = Math.max(1, Math.floor(page));
// //   const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
// //   if (!db) return { items: [], total: 0, page: safePage, pageSize: safePageSize, totalPages: 0 };

// //   const columns = {
// //     id: materials.id,
// //     code: materials.code,
// //     name: materials.name,
// //     description: materials.description,
// //     unit: materials.unit,
// //     barcode: materials.barcode,
// //     minimumStock: materials.minimumStock,
// //     isActive: materials.isActive,
// //   };
// //   const query = search.trim().toLocaleLowerCase("en-US");
// //   const materialRows = await db
// //     .select(columns)
// //     .from(materials)
// //     .orderBy(materials.id);
// //   const materialMatchesSearch = (material: (typeof materialRows)[number]) =>
// //     [material.code, material.name, material.barcode].some(value =>
// //       String(value ?? "")
// //         .toLocaleLowerCase("en-US")
// //         .includes(query)
// //     );
// //   const materialGroups = groupMaterialsByCode(materialRows).filter(
// //     group => !query || group.rows.some(materialMatchesSearch)
// //   );
// //   const total = materialGroups.length;
// //   const totalPages = Math.ceil(total / safePageSize);
// //   const pageGroups = materialGroups.slice(
// //     (safePage - 1) * safePageSize,
// //     safePage * safePageSize
// //   );
// //   if (!pageGroups.length)
// //     return { items: [], total, page: safePage, pageSize: safePageSize, totalPages };

// //   const pageMaterialIds = pageGroups.flatMap(group =>
// //     group.rows.map(row => row.id)
// //   );
// //   const balanceRows = await db
// //     .select({
// //       materialId: inventoryBalances.materialId,
// //       onHandQuantity: inventoryBalances.onHandQuantity,
// //     })
// //     .from(inventoryBalances)
// //     .where(inArray(inventoryBalances.materialId, pageMaterialIds));
// //   const currentQuantities = new Map<number, number>();
// //   for (const balance of balanceRows) {
// //     currentQuantities.set(
// //       balance.materialId,
// //       (currentQuantities.get(balance.materialId) ?? 0) +
// //       Number(balance.onHandQuantity ?? 0)
// //     );
// //   }

// //   return {
// //     items: pageGroups.map(group => {
// //       const displayMaterial =
// //         query && !materialMatchesSearch(group.canonical)
// //           ? (group.rows.find(materialMatchesSearch) ?? group.canonical)
// //           : group.canonical;
// //       return {
// //         ...displayMaterial,
// //         currentQuantity: String(
// //           group.rows.reduce(
// //             (totalQuantity, material) =>
// //               totalQuantity + (currentQuantities.get(material.id) ?? 0),
// //             0
// //           )
// //         ),
// //       };
// //     }),
// //     total,
// //     page: safePage,
// //     pageSize: safePageSize,
// //     totalPages,
// //   };
// // }

// // export async function createMaterial(
// //   input: {
// //     code: string;
// //     name: string;
// //     description?: string;
// //     unit: string;
// //     barcode?: string;
// //     minimumStock: number;
// //   },
// //   actorId: number
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const result = await tx.insert(materials).values({
// //       code: input.code.trim(),
// //       name: input.name.trim(),
// //       description: input.description?.trim() || null,
// //       unit: input.unit.trim(),
// //       barcode: input.barcode?.trim() || null,
// //       minimumStock: String(input.minimumStock),
// //       isActive: true,
// //     });
// //     const id = Number(result[0].insertId);
// //     if (!Number.isInteger(id) || id <= 0) {
// //       throw new Error(
// //         "تعذر إنشاء المادة بمعرّف صحيح. تحقق من أن materials.id هو PRIMARY KEY وAUTO_INCREMENT، ثم أعد المحاولة."
// //       );
// //     }
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "material_created",
// //       entityType: "material",
// //       entityId: id,
// //       entityLabel: input.name.trim(),
// //       details: `إضافة مادة جديدة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
// //     });
// //     return { success: true as const, id };
// //   });
// // }

// // export async function updateMaterial(
// //   id: number,
// //   input: {
// //     code: string;
// //     name: string;
// //     description?: string;
// //     unit: string;
// //     barcode?: string;
// //     minimumStock: number;
// //   },
// //   actorId: number
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     await tx
// //       .update(materials)
// //       .set({
// //         code: input.code.trim(),
// //         name: input.name.trim(),
// //         description: input.description?.trim() || null,
// //         unit: input.unit.trim(),
// //         barcode: input.barcode?.trim() || null,
// //         minimumStock: String(input.minimumStock),
// //       })
// //       .where(eq(materials.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "material_updated",
// //       entityType: "material",
// //       entityId: id,
// //       entityLabel: input.name.trim(),
// //       details: `تعديل بيانات المادة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function deactivateMaterial(id: number, actorId: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const [material] = await tx
// //       .select({ id: materials.id, name: materials.name, code: materials.code })
// //       .from(materials)
// //       .where(eq(materials.id, id))
// //       .limit(1);
// //     if (!material) throw new Error("المادة غير موجودة.");
// //     await tx
// //       .update(materials)
// //       .set({ isActive: false })
// //       .where(eq(materials.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "material_deactivated",
// //       entityType: "material",
// //       entityId: id,
// //       entityLabel: material.name,
// //       details: `تعطيل المادة ذات الرمز ${material.code} دون حذف سجلها أو حركاتها التاريخية.`,
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function deleteMaterial(id: number, deletedBy: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const [material] = await tx
// //       .select({ id: materials.id, name: materials.name, code: materials.code })
// //       .from(materials)
// //       .where(eq(materials.id, id))
// //       .limit(1);
// //     if (!material) throw new Error("المادة غير موجودة.");
// //     const [memoItem] = await tx
// //       .select({ id: memoItems.id })
// //       .from(memoItems)
// //       .where(eq(memoItems.materialId, id))
// //       .limit(1);
// //     if (memoItem)
// //       throw new Error(
// //         `لا يمكن حذف المادة «${material.name}» نهائيًا لأنها ما تزال مستخدمة في مذكرة موجودة. احذف تلك المذكرة أولًا أو أزل المادة منها، أو عطّل المادة بدل حذفها.`
// //       );
// //     const [movement] = await tx
// //       .select({ id: stockMovements.id })
// //       .from(stockMovements)
// //       .where(eq(stockMovements.materialId, id))
// //       .limit(1);
// //     if (movement)
// //       throw new Error(
// //         `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها حركة مخزون تاريخية مسجلة، وتبقى محمية للحفاظ على سلامة السجل. يمكن تعطيلها بدل حذفها.`
// //       );
// //     // أرصدة صفرية متبقية من مذكرات محذوفة لا تمنع الحذف: تُنظَّف مع المادة.
// //     // أي رصيد غير صفري (افتتاحي/حالي/محجوز) يبقى مانعًا.
// //     const balances = await tx
// //       .select()
// //       .from(inventoryBalances)
// //       .where(eq(inventoryBalances.materialId, id))
// //       .for("update");
// //     const nonzero = balances.some(
// //       b =>
// //         Number(b.openingQuantity ?? 0) !== 0 ||
// //         Number(b.onHandQuantity ?? 0) !== 0 ||
// //         Number(b.reservedQuantity ?? 0) !== 0
// //     );
// //     if (nonzero)
// //       throw new Error(
// //         `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها رصيدًا غير صفري في المخزون. صفّر الرصيد أولًا أو عطّل المادة بدل حذفها.`
// //       );
// //     if (balances.length > 0)
// //       await tx
// //         .delete(inventoryBalances)
// //         .where(eq(inventoryBalances.materialId, id));
// //     await tx.delete(materials).where(eq(materials.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId: deletedBy,
// //       action: "material_deleted",
// //       entityType: "material",
// //       entityId: id,
// //       entityLabel: material.name,
// //       details: `حذف نهائي لمادة غير مرتبطة: الرمز ${material.code}، مع تنظيف ${balances.length} رصيد صفري متبقٍ.`,
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function getEntitiesOverview() {
// //   const db = await getDb();
// //   if (!db) return { warehouses: [], parties: [] };
// //   const [warehouseRows, partyRows] = await Promise.all([
// //     db
// //       .select({
// //         id: warehouses.id,
// //         code: warehouses.code,
// //         name: warehouses.name,
// //         kind: warehouses.kind,
// //         isActive: warehouses.isActive,
// //       })
// //       .from(warehouses)
// //       .limit(80),
// //     db
// //       .select({
// //         id: parties.id,
// //         legacyNumber: parties.legacyNumber,
// //         name: parties.name,
// //         type: parties.type,
// //         phone: parties.phone,
// //         isActive: parties.isActive,
// //       })
// //       .from(parties)
// //       .limit(80),
// //   ]);
// //   return { warehouses: warehouseRows, parties: partyRows };
// // }

// // export async function listWarehouses(search = "", limit = 200) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const columns = {
// //     id: warehouses.id,
// //     code: warehouses.code,
// //     name: warehouses.name,
// //     kind: warehouses.kind,
// //     notes: warehouses.notes,
// //     isActive: warehouses.isActive,
// //   };
// //   const term = search.trim();
// //   return term
// //     ? db
// //       .select(columns)
// //       .from(warehouses)
// //       .where(
// //         or(
// //           like(warehouses.code, `%${term}%`),
// //           like(warehouses.name, `%${term}%`)
// //         )
// //       )
// //       .limit(limit)
// //     : db.select(columns).from(warehouses).limit(limit);
// // }

// // export async function listParties(search = "", limit = 200) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const columns = {
// //     id: parties.id,
// //     legacyNumber: parties.legacyNumber,
// //     name: parties.name,
// //     type: parties.type,
// //     phone: parties.phone,
// //     address: parties.address,
// //     isActive: parties.isActive,
// //   };
// //   const term = search.trim();
// //   return term
// //     ? db
// //       .select(columns)
// //       .from(parties)
// //       .where(
// //         or(
// //           like(parties.name, `%${term}%`),
// //           like(parties.legacyNumber, `%${term}%`),
// //           like(parties.phone, `%${term}%`)
// //         )
// //       )
// //       .limit(limit)
// //     : db.select(columns).from(parties).limit(limit);
// // }

// // export async function createWarehouse(
// //   input: {
// //     code: string;
// //     name: string;
// //     // kind: "central" | "branch" | "storage";
// //     kind: "central" | "branch" | "storage" | null;
// //     notes?: string;
// //   },
// //   actorId: number
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const result = await tx.insert(warehouses).values({
// //       code: input.code.trim(),
// //       name: input.name.trim(),
// //       kind: input.kind,
// //       notes: input.notes?.trim() || null,
// //       isActive: true,
// //     });
// //     const id = Number(result[0].insertId);
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "warehouse_created",
// //       entityType: "warehouse",
// //       entityId: id,
// //       entityLabel: input.name.trim(),
// //       details: `إضافة مستودع جديد: الرمز ${input.code.trim()}؛النوع  ${input.kind ?? "غير محدد"}`,
// //     });
// //     return { success: true as const, id };
// //   });
// // }

// // export async function updateWarehouse(
// //   id: number,
// //   input: {
// //     code: string;
// //     name: string;
// //     // kind: "central" | "branch" | "storage";
// //     kind: "central" | "branch" | "storage" | null;
// //     notes?: string;
// //   },
// //   actorId: number
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     await tx
// //       .update(warehouses)
// //       .set({
// //         code: input.code.trim(),
// //         name: input.name.trim(),
// //         kind: input.kind,
// //         notes: input.notes?.trim() || null,
// //       })
// //       .where(eq(warehouses.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "warehouse_updated",
// //       entityType: "warehouse",
// //       entityId: id,
// //       entityLabel: input.name.trim(),
// //       details: `تعديل المستودع: الرمز ${input.code.trim()}؛النوع ${input.kind ?? "غير محدد"}.`,
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function deactivateWarehouse(id: number, actorId: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const [warehouse] = await tx
// //       .select({ name: warehouses.name, code: warehouses.code })
// //       .from(warehouses)
// //       .where(eq(warehouses.id, id))
// //       .limit(1);
// //     if (!warehouse) throw new Error("المستودع غير موجود.");
// //     await tx
// //       .update(warehouses)
// //       .set({ isActive: false })
// //       .where(eq(warehouses.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "warehouse_deactivated",
// //       entityType: "warehouse",
// //       entityId: id,
// //       entityLabel: warehouse.name,
// //       details: `تعطيل المستودع ذي الرمز ${warehouse.code} دون حذف سجلاته.`,
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function deleteWarehouse(id: number, deletedBy: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const [warehouse] = await tx
// //       .select({
// //         id: warehouses.id,
// //         code: warehouses.code,
// //         name: warehouses.name,
// //       })
// //       .from(warehouses)
// //       .where(eq(warehouses.id, id))
// //       .limit(1);
// //     if (!warehouse) throw new Error("المستودع غير موجود.");
// //     const [memo] = await tx
// //       .select({ id: memos.id })
// //       .from(memos)
// //       .where(eq(memos.warehouseId, id))
// //       .limit(1);
// //     const [balance] = await tx
// //       .select({ id: inventoryBalances.id })
// //       .from(inventoryBalances)
// //       .where(eq(inventoryBalances.warehouseId, id))
// //       .limit(1);
// //     const [movement] = await tx
// //       .select({ id: stockMovements.id })
// //       .from(stockMovements)
// //       .where(eq(stockMovements.warehouseId, id))
// //       .limit(1);
// //     if (memo || balance || movement)
// //       throw new Error(
// //         "لا يمكن حذف هذا المستودع نهائيًا لأنه مرتبط بمذكرة أو رصيد أو حركة مخزون تاريخية."
// //       );
// //     await tx.delete(warehouses).where(eq(warehouses.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId: deletedBy,
// //       action: "warehouse_deleted",
// //       entityType: "warehouse",
// //       entityId: id,
// //       entityLabel: warehouse.name,
// //       details: `حذف نهائي لمستودع غير مرتبط: الرمز ${warehouse.code}.`,
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function createParty(
// //   input: {
// //     legacyNumber?: string;
// //     name: string;
// //     type: "supplier" | "recipient" | "both" | "internal";
// //     phone?: string;
// //     address?: string;
// //   },
// //   actorId: number
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const result = await tx.insert(parties).values({
// //       legacyNumber: input.legacyNumber?.trim() || null,
// //       name: input.name.trim(),
// //       type: input.type,
// //       phone: input.phone?.trim() || null,
// //       address: input.address?.trim() || null,
// //       isActive: true,
// //     });
// //     const id = Number(result[0].insertId);
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "party_created",
// //       entityType: "party",
// //       entityId: id,
// //       entityLabel: input.name.trim(),
// //       details: `إضافة جهة جديدة من نوع ${input.type}.`,
// //     });
// //     return { success: true as const, id };
// //   });
// // }

// // export async function updateParty(
// //   id: number,
// //   input: {
// //     legacyNumber?: string;
// //     name: string;
// //     type: "supplier" | "recipient" | "both" | "internal";
// //     phone?: string;
// //     address?: string;
// //   },
// //   actorId: number
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     await tx
// //       .update(parties)
// //       .set({
// //         legacyNumber: input.legacyNumber?.trim() || null,
// //         name: input.name.trim(),
// //         type: input.type,
// //         phone: input.phone?.trim() || null,
// //         address: input.address?.trim() || null,
// //       })
// //       .where(eq(parties.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "party_updated",
// //       entityType: "party",
// //       entityId: id,
// //       entityLabel: input.name.trim(),
// //       details: `تعديل جهة من نوع ${input.type}.`,
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function listColleges(search = "", limit = 200) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const term = search.trim();
// //   const columns = {
// //     id: colleges.id,
// //     code: colleges.code,
// //     name: colleges.name,
// //     notes: colleges.notes,
// //     isActive: colleges.isActive,
// //   };
// //   return term
// //     ? db
// //       .select(columns)
// //       .from(colleges)
// //       .where(
// //         or(like(colleges.name, `%${term}%`), like(colleges.code, `%${term}%`))
// //       )
// //       .limit(limit)
// //     : db.select(columns).from(colleges).limit(limit);
// // }

// // export async function createCollege(
// //   input: { code?: string; name: string; notes?: string },
// //   actorId: number
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const result = await tx.insert(colleges).values({
// //       code: input.code?.trim() || null,
// //       name: input.name.trim(),
// //       notes: input.notes?.trim() || null,
// //       isActive: true,
// //     });
// //     const id = Number(result[0].insertId);
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "college_created",
// //       entityType: "college",
// //       entityId: id,
// //       entityLabel: input.name.trim(),
// //       details: `إضافة كلية جديدة: الرمز ${input.code?.trim() || "غير محدد"}.`,
// //     });
// //     return { success: true as const, id };
// //   });
// // }

// // export async function updateCollege(
// //   id: number,
// //   input: { code?: string; name: string; notes?: string },
// //   actorId: number
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     await tx
// //       .update(colleges)
// //       .set({
// //         code: input.code?.trim() || null,
// //         name: input.name.trim(),
// //         notes: input.notes?.trim() || null,
// //       })
// //       .where(eq(colleges.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "college_updated",
// //       entityType: "college",
// //       entityId: id,
// //       entityLabel: input.name.trim(),
// //       details: `تعديل كلية: الرمز ${input.code?.trim() || "غير محدد"}.`,
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function deactivateCollege(id: number, actorId: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const [college] = await tx
// //       .select({ name: colleges.name, code: colleges.code })
// //       .from(colleges)
// //       .where(eq(colleges.id, id))
// //       .limit(1);
// //     if (!college) throw new Error("الكلية غير موجودة.");
// //     await tx
// //       .update(colleges)
// //       .set({ isActive: false })
// //       .where(eq(colleges.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "college_deactivated",
// //       entityType: "college",
// //       entityId: id,
// //       entityLabel: college.name,
// //       details: `تعطيل كلية: الرمز ${college.code || "غير محدد"}.`,
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function deactivateParty(id: number, actorId: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const [party] = await tx
// //       .select({ name: parties.name })
// //       .from(parties)
// //       .where(eq(parties.id, id))
// //       .limit(1);
// //     if (!party) throw new Error("الجهة غير موجودة.");
// //     await tx.update(parties).set({ isActive: false }).where(eq(parties.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId,
// //       action: "party_deactivated",
// //       entityType: "party",
// //       entityId: id,
// //       entityLabel: party.name,
// //       details: "تعطيل الجهة دون حذف مذكراتها أو سجلاتها التاريخية.",
// //     });
// //     return { success: true as const };
// //   });
// // }

// // type MemoClassification = "purchase" | "adjustment" | "transfer" | "return";

// // const legacyMemoClassification = (
// //   type: "inbound" | "outbound",
// //   notes?: string | null
// // ): MemoClassification => {
// //   const value = notes ?? "";
// //   const marker = value.match(/__memo_classification:(purchase|adjustment|transfer|return)__/i);
// //   if (marker) return marker[1].toLowerCase() as MemoClassification;
// //   if (type === "outbound")
// //     return /تركيب|تنسيق|تحويل/.test(value) ? "transfer" : "adjustment";
// //   return /إدخال مواد قديمة|إرجاع|مرتجع/.test(value) ? "return" : "purchase";
// // };

// // export async function listMemos(type: "inbound" | "outbound", limit = 60) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const rows = await db
// //     .select({
// //       id: memos.id,
// //       memoNumber: memos.memoNumber,
// //       sourceMemoNumber: memos.sourceMemoNumber,
// //       type: memos.type,
// //       notes: memos.notes,
// //       status: memos.status,
// //       memoDate: memos.memoDate,
// //       // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) في قائمة المذكرات.
// //       createdAt: memos.createdAt,
// //       folderNumber: memos.folderNumber,
// //       orderNumber: memos.orderNumber,
// //       invoiceNumber: memos.invoiceNumber,
// //       referenceNumber: memos.referenceNumber,
// //       warehouseId: memos.warehouseId,
// //       partyName: parties.name,
// //       partyType: parties.type,
// //       warehouseName: warehouses.name,
// //     })
// //     .from(memos)
// //     .leftJoin(parties, eq(memos.partyId, parties.id))
// //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// //     .where(eq(memos.type, type))
// //     .orderBy(desc(memos.memoDate))
// //     .limit(limit);
// //   return rows.map(row => ({
// //     ...row,
// //     classification: legacyMemoClassification(row.type, row.notes),
// //   }));
// // }

// // export async function createFinancialEntry(input: {
// //   entryNumber: string;
// //   entryDate: Date;
// //   warehouseId: number;
// //   invoiceNumber?: string;
// //   referenceNumber?: string;
// //   amount: number;
// //   currency?: string;
// //   description?: string;
// //   source?: "manual" | "excel" | "legacy";
// //   createdBy: number;
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const result = await tx.insert(financialEntries).values({
// //       entryNumber: input.entryNumber.trim(),
// //       entryDate: input.entryDate,
// //       warehouseId: input.warehouseId,
// //       invoiceNumber: input.invoiceNumber?.trim() || null,
// //       referenceNumber: input.referenceNumber?.trim() || null,
// //       amount: String(input.amount),
// //       currency: input.currency?.trim() || "SYP",
// //       description: input.description?.trim() || null,
// //       source: input.source ?? "manual",
// //       createdBy: input.createdBy,
// //     });
// //     const id = Number(result[0].insertId);
// //     await writeAdminAudit(tx, {
// //       actorId: input.createdBy,
// //       action: "financial_entry_created",
// //       entityType: "import_batch",
// //       entityId: id,
// //       entityLabel: input.entryNumber.trim(),
// //       details: `إضافة قيد مالي بقيمة ${input.amount} ${input.currency ?? "SYP"}.`,
// //     });
// //     return { success: true as const, id };
// //   });
// // }

// // export async function listFinancialEntries(warehouseIds?: number[] | null) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const conditions = warehouseIds?.length
// //     ? [inArray(financialEntries.warehouseId, warehouseIds)]
// //     : [];
// //   return db
// //     .select({
// //       id: financialEntries.id,
// //       entryNumber: financialEntries.entryNumber,
// //       entryDate: financialEntries.entryDate,
// //       warehouseId: financialEntries.warehouseId,
// //       invoiceNumber: financialEntries.invoiceNumber,
// //       disbursementNumber: financialEntries.disbursementNumber,
// //       receiptMemoNumber: financialEntries.receiptMemoNumber,
// //       referenceNumber: financialEntries.referenceNumber,
// //       amount: financialEntries.amount,
// //       currency: financialEntries.currency,
// //       description: financialEntries.description,
// //       source: financialEntries.source,
// //       warehouseName: warehouses.name,
// //     })
// //     .from(financialEntries)
// //     .innerJoin(warehouses, eq(financialEntries.warehouseId, warehouses.id))
// //     .where(conditions.length ? and(...conditions) : undefined)
// //     .orderBy(desc(financialEntries.entryDate), desc(financialEntries.id));
// // }

// // export async function reconcileMemo(memoId: number, matchedBy: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const [memo] = await tx
// //       .select({
// //         id: memos.id,
// //         warehouseId: memos.warehouseId,
// //         memoNumber: memos.memoNumber,
// //         sourceMemoNumber: memos.sourceMemoNumber,
// //         invoiceNumber: memos.invoiceNumber,
// //         referenceNumber: memos.referenceNumber,
// //       })
// //       .from(memos)
// //       .where(eq(memos.id, memoId))
// //       .limit(1);
// //     if (!memo) throw new Error("المذكرة غير موجودة.");
// //     const [totals] = await tx
// //       .select({ total: sql<string>`coalesce(sum(${memoItems.quantity} * coalesce(${memoItems.unitPrice}, 0)), 0)` })
// //       .from(memoItems)
// //       .where(eq(memoItems.memoId, memoId));
// //     const internalWithoutLegacyPrefix = memo.memoNumber.replace(/^legacy[-_]/i, "");
// //     const importedMemoKey = internalWithoutLegacyPrefix.match(
// //       /^(?:SRC|CST)-(.+)-\d{8}-.+$/i
// //     );
// //     const dateSuffixedMemoKey = internalWithoutLegacyPrefix.match(/^(.+)-\d{8}$/);
// //     const displayMemoNumber =
// //       memo.sourceMemoNumber?.trim() ||
// //       importedMemoKey?.[1] ||
// //       dateSuffixedMemoKey?.[1] ||
// //       internalWithoutLegacyPrefix;
// //     const keys = [memo.invoiceNumber, memo.referenceNumber, displayMemoNumber, memo.memoNumber]
// //       .filter(Boolean)
// //       .map(value => String(value));
// //     const candidates = await tx
// //       .select()
// //       .from(financialEntries)
// //       .where(
// //         and(
// //           eq(financialEntries.warehouseId, memo.warehouseId),
// //           or(
// //             ...keys.flatMap(key => [
// //               eq(financialEntries.entryNumber, key),
// //               eq(financialEntries.invoiceNumber, key),
// //               eq(financialEntries.referenceNumber, key),
// //               eq(financialEntries.receiptMemoNumber, key),
// //             ])
// //           )
// //         )
// //       )
// //       .limit(1);
// //     const entry = candidates[0];
// //     const memoTotal = Number(totals?.total ?? 0);
// //     const entryAmount = Number(entry?.amount ?? 0);
// //     const receiptMemoMatches =
// //       !entry?.receiptMemoNumber ||
// //       entry.receiptMemoNumber.trim() === displayMemoNumber.trim();
// //     const status = !entry
// //       ? "not_found"
// //       : receiptMemoMatches && Math.abs(memoTotal - entryAmount) < 0.01
// //         ? "matched"
// //         : "mismatch";
// //     const differenceAmount = entry ? memoTotal - entryAmount : memoTotal;
// //     await tx.delete(memoReconciliations).where(eq(memoReconciliations.memoId, memoId));
// //     await tx.insert(memoReconciliations).values({
// //       memoId,
// //       financialEntryId: entry?.id ?? null,
// //       status,
// //       differenceAmount: String(differenceAmount),
// //       matchedBy,
// //       matchedAt: new Date(),
// //       notes: status === "not_found"
// //         ? "لم يتم العثور على قيد مالي مطابق."
// //         : !receiptMemoMatches
// //           ? `رقم مذكرة الاستلام في المالية (${entry?.receiptMemoNumber}) لا يطابق مذكرة المستودع (${displayMemoNumber}).`
// //           : null,
// //     });
// //     await writeAdminAudit(tx, {
// //       actorId: matchedBy,
// //       action: "memo_reconciled",
// //       entityType: "memo",
// //       entityId: memoId,
// //       entityLabel: memo.memoNumber,
// //       details: `نتيجة المطابقة المالية: ${status}؛ الفرق ${differenceAmount}.`,
// //     });
// //     return {
// //       status,
// //       memoTotal,
// //       financialTotal: entry ? entryAmount : null,
// //       differenceAmount,
// //       financialEntry: entry ?? null,
// //     };
// //   });
// // }

// // export async function getMemoReconciliation(memoId: number) {
// //   const db = await getDb();
// //   if (!db) return null;
// //   const [row] = await db
// //     .select({
// //       id: memoReconciliations.id,
// //       memoId: memoReconciliations.memoId,
// //       financialEntryId: memoReconciliations.financialEntryId,
// //       status: memoReconciliations.status,
// //       differenceAmount: memoReconciliations.differenceAmount,
// //       matchedAt: memoReconciliations.matchedAt,
// //       notes: memoReconciliations.notes,
// //       entryNumber: financialEntries.entryNumber,
// //       financialAmount: financialEntries.amount,
// //     })
// //     .from(memoReconciliations)
// //     .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
// //     .where(eq(memoReconciliations.memoId, memoId))
// //     .limit(1);
// //   return row ?? null;
// // }

// // export async function getNextMemoSerialNumber(
// //   type: "inbound" | "outbound" = "inbound",
// //   classification: MemoClassification = "purchase",
// //   folderNumber?: string
// // ) {
// //   const db = await getDb();
// //   if (!db) return "1";
// //   const normalizedFolder = folderNumber?.trim();
// //   if (!normalizedFolder) return "1";
// //   // التسلسل داخل المجلد مستقل لكل نوع مذكرة: مذكرات نوع آخر في المجلد
// //   // نفسه لا تقدّم الرقم المقترح لهذا النوع.
// //   const rows = await db
// //     .select({
// //       memoNumber: memos.memoNumber,
// //       itemCount: count(memoItems.id),
// //       type: memos.type,
// //       notes: memos.notes,
// //     })
// //     .from(memos)
// //     .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
// //     .where(eq(memos.folderNumber, normalizedFolder))
// //     .groupBy(memos.id);
// //   // قيد قاعدة البيانات على (الاتجاه، المجلد، الرقم): الرقم المقترح يجب أن
// //   // يكون حرًا فعليًا في المجلد، لا رقم النوع التالي فقط.
// //   return String(
// //     nextAvailableMemoSerial(rows, type, classification) ??
// //       MEMOS_PER_FOLDER + 1
// //   );
// // }

// // export async function getNextMemoId() {
// //   const db = await getDb();
// //   if (!db) return "1";
// //   const [latestMemo] = await db
// //     .select({ id: memos.id })
// //     .from(memos)
// //     .orderBy(desc(memos.id))
// //     .limit(1);
// //   return String((latestMemo?.id ?? 0) + 1);
// // }

// // export async function listJournalLines(input: {
// //   type: "inbound" | "outbound";
// //   fromDate?: Date;
// //   toDate?: Date;
// //   limit?: number;
// // }) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const conditions = [eq(memos.type, input.type), eq(memos.status, "approved")];
// //   if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
// //   if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
// //   return db
// //     .select({
// //       id: memoItems.id,
// //       memoId: memos.id,
// //       memoNumber: memos.memoNumber,
// //       memoDate: memos.memoDate,
// //       memoStatus: memos.status,
// //       notes: memos.notes,
// //       materialCode: materials.code,
// //       materialName: materials.name,
// //       materialDescription: materials.description,
// //       unit: materials.unit,
// //       warehouseId: memos.warehouseId,
// //       quantity: memoItems.quantity,
// //       partyName: parties.name,
// //       warehouseName: warehouses.name,
// //     })
// //     .from(memoItems)
// //     .innerJoin(memos, eq(memoItems.memoId, memos.id))
// //     .innerJoin(materials, eq(memoItems.materialId, materials.id))
// //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// //     .leftJoin(parties, eq(memos.partyId, parties.id))
// //     .where(and(...conditions))
// //     .orderBy(memos.memoDate, memos.id, memoItems.id)
// //     .limit(input.limit ?? 10_000);
// // }

// // export async function createMemo(input: {
// //   type: "inbound" | "outbound";
// //   classification: MemoClassification;
// //   memoNumber: string;
// //   warehouseId: number;
// //   partyId?: number;
// //   folderNumber?: string;
// //   orderNumber?: string;
// //   orderDate?: Date;
// //   invoiceNumber?: string;
// //   invoiceDate?: Date;
// //   referenceNumber?: string;
// //   memoDate: Date;
// //   notes?: string;
// //   createdBy: number;
// //   items: Array<{
// //     materialId: number;
// //     quantity: number;
// //     unitPrice?: number;
// //     notes?: string;
// //   }>;
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   if (input.items.length === 0)
// //     throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
// //   return db.transaction(async tx => {
// //     const status = "approved" as const;
// //     const postedAt = new Date();
// //     const memoNumber = input.memoNumber.trim();
// //     const folderNumber = input.folderNumber?.trim() || "";
// //     if (!folderNumber)
// //       throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
// //     if (
// //       !/^\d+$/.test(memoNumber) ||
// //       Number(memoNumber) < 1 ||
// //       Number(memoNumber) > MEMOS_PER_FOLDER
// //     )
// //       throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
// //     if (!input.referenceNumber?.trim())
// //       throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
// //     const sameNumberRows = await tx
// //       .select({ id: memos.id, type: memos.type, notes: memos.notes })
// //       .from(memos)
// //       .where(
// //         and(
// //           eq(memos.type, input.type),
// //           eq(memos.folderNumber, folderNumber),
// //           eq(memos.memoNumber, memoNumber)
// //         )
// //       );
// //     // if (sameNumberRows.length > 0)
// //     //   throw new Error(
// //     //     `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber} لمذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} أخرى. اختر رقمًا آخر أو حدّث النموذج ليقترح الرقم الحر التالي.`
// //     //   );

// //     const sameClassificationRows = sameNumberRows.filter(row =>
// //   classifyMemo({
// //     type: row.type,
// //     notes: row.notes,
// //     classification: undefined,
// //   }) === input.classification
// // );

// // if (sameClassificationRows.length > 0)
// //   throw new Error(
// //     `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber} لنوع المذكرة نفسه. اختر رقمًا آخر أو حدّث النموذج ليقترح الرقم الحر التالي.`
// //   );
// //     {
// //       const previousRows = await tx
// //         .select({
// //           memoNumber: memos.memoNumber,
// //           itemCount: count(memoItems.id),
// //           type: memos.type,
// //           notes: memos.notes,
// //         })
// //         .from(memos)
// //         .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
// //         .where(eq(memos.folderNumber, folderNumber))
// //         .groupBy(memos.id);
// //       const newPageCount = memoPageCount(input.items.length);
// //       const expectedSerial = nextAvailableMemoSerial(
// //         previousRows,
// //         input.type,
// //         input.classification,
// //         newPageCount
// //       );
// //       if (expectedSerial === null)
// //         throw new Error(`لا توجد أرقام صفحات حرة كافية لهذه المذكرة في المجلد ${folderNumber} (الحد الأقصى ${MEMOS_PER_FOLDER} صفحة). اختر مجلدًا آخر.`);
// //       if (Number(memoNumber) !== expectedSerial)
// //         throw new Error(`الرقم التسلسلي الحر التالي لهذا النوع في المجلد هو ${expectedSerial} (الأرقام قبله محجوزة لمذكرات أخرى في المجلد نفسه). حدّث النموذج ثم حاول مرة أخرى.`);
// //       if (!memoSerialRangeFits(expectedSerial, newPageCount))
// //         throw new Error(`المذكرة تحتاج إلى ${newPageCount} صفحات، ولا تكفي أرقام المجلد المتبقية. حد المجلد ${MEMOS_PER_FOLDER} صفحة.`);
// //     }
// //     if (input.partyId) {
// //       const [party] = await tx
// //         .select({ type: parties.type })
// //         .from(parties)
// //         .where(eq(parties.id, input.partyId))
// //         .limit(1);
// //       const allowed =
// //         input.classification === "purchase"
// //           ? ["supplier", "both"]
// //           : input.classification === "transfer"
// //             ? ["internal", "both"]
// //             : ["recipient", "internal", "both"];
// //       if (!party || !allowed.includes(party.type))
// //         throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
// //     }
// //     const financialNumber = input.referenceNumber?.trim() || null;
// //     let result;
// //     try {
// //       result = await tx.insert(memos).values({
// //       type: input.type,
// //       memoNumber,
// //       status,
// //       approvedBy: input.createdBy,
// //       approvedAt: postedAt,
// //       reviewedBy: input.createdBy,
// //       reviewedAt: postedAt,
// //       warehouseId: input.warehouseId,
// //       partyId: input.partyId ?? null,
// //       folderNumber: folderNumber || null,
// //       orderNumber: input.orderNumber?.trim() || null,
// //       orderDate: input.orderDate ?? null,
// //       invoiceNumber: input.invoiceNumber?.trim() || null,
// //       invoiceDate: input.invoiceDate ?? null,
// //       referenceNumber: financialNumber,
// //       memoDate: input.memoDate,
// //       notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
// //         createdBy: input.createdBy,
// //       });
// //     } catch (error) {
// //       const message = error instanceof Error ? error.message : String(error);
// //       if (/duplicate|memos_type_folder_number_uq|ER_DUP_ENTRY/i.test(message))
// //         throw new Error(
// //           `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber}. حدّث النموذج ليقترح الرقم الحر التالي ثم حاول مرة أخرى.`
// //         );
// //       throw error;
// //     }
// //     const memoId = Number(result[0].insertId);
// //     await tx.insert(memoItems).values(
// //       input.items.map(item => ({
// //         memoId,
// //         materialId: item.materialId,
// //         quantity: String(item.quantity),
// //         unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
// //         notes: item.notes?.trim() || null,
// //       }))
// //     );
// //     const insertedItems = await tx
// //       .select()
// //       .from(memoItems)
// //       .where(eq(memoItems.memoId, memoId));
// //     for (const item of insertedItems) {
// //       const quantity = Number(item.quantity);
// //       const [balance] = await tx
// //         .select()
// //         .from(inventoryBalances)
// //         .where(
// //           and(
// //             eq(inventoryBalances.materialId, item.materialId),
// //             eq(inventoryBalances.warehouseId, input.warehouseId)
// //           )
// //         )
// //         .limit(1)
// //         .for("update");
// //       if (
// //         input.type === "outbound" &&
// //         (!balance || Number(balance.onHandQuantity) < quantity)
// //       ) {
// //         const [material] = await tx
// //           .select({ name: materials.name, code: materials.code })
// //           .from(materials)
// //           .where(eq(materials.id, item.materialId))
// //           .limit(1);
// //         const available = Number(balance?.onHandQuantity ?? 0);
// //         throw new Error(
// //           `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
// //         );
// //       }
// //       if (balance) {
// //         const updatedQuantity =
// //           input.type === "inbound"
// //             ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
// //             : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
// //         await tx
// //           .update(inventoryBalances)
// //           .set({ onHandQuantity: updatedQuantity })
// //           .where(eq(inventoryBalances.id, balance.id));
// //       } else {
// //         await tx.insert(inventoryBalances).values({
// //           materialId: item.materialId,
// //           warehouseId: input.warehouseId,
// //           partyId: input.partyId ?? null,
// //           openingQuantity: "0",
// //           onHandQuantity: String(quantity),
// //           reservedQuantity: "0",
// //         });
// //       }
// //       await tx.insert(stockMovements).values({
// //         materialId: item.materialId,
// //         warehouseId: input.warehouseId,
// //         partyId: input.partyId ?? null,
// //         memoId,
// //         memoItemId: item.id,
// //         movementType: input.type,
// //         quantityIn: String(input.type === "inbound" ? quantity : 0),
// //         quantityOut: String(input.type === "outbound" ? quantity : 0),
// //         occurredAt: input.memoDate,
// //         createdBy: input.createdBy,
// //       });
// //     }
// //     await writeAdminAudit(tx, {
// //       actorId: input.createdBy,
// //       action: "memo_created",
// //       entityType: "memo",
// //       entityId: memoId,
// //       entityLabel: memoNumber,
// //       details: `إنشاء مذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} وترحيل ${input.items.length} مادة إلى المخزون.`,
// //     });
// //     return { success: true as const, id: memoId, status };
// //   });
// // }

// // export async function getMemoDetails(id: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   const [header] = await db
// //     .select({
// //       id: memos.id,
// //       type: memos.type,
// //       memoNumber: memos.memoNumber,
// //       sourceMemoNumber: memos.sourceMemoNumber,
// //       status: memos.status,
// //       warehouseId: memos.warehouseId,
// //       partyId: memos.partyId,
// //       memoDate: memos.memoDate,
// //       folderNumber: memos.folderNumber,
// //       orderNumber: memos.orderNumber,
// //       orderDate: memos.orderDate,
// //       invoiceNumber: memos.invoiceNumber,
// //       invoiceDate: memos.invoiceDate,
// //       referenceNumber: memos.referenceNumber,
// //       notes: memos.notes,
// //       // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) خادمًا وواجهةً.
// //       createdAt: memos.createdAt,
// //       partyName: parties.name,
// //       partyType: parties.type,
// //       warehouseName: warehouses.name,
// //     })
// //     .from(memos)
// //     .leftJoin(parties, eq(memos.partyId, parties.id))
// //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// //     .where(eq(memos.id, id))
// //     .limit(1);
// //   if (!header) throw new Error("المذكرة غير موجودة.");
// //   const items = await db
// //     .select({
// //       id: memoItems.id,
// //       materialId: memoItems.materialId,
// //       code: materials.code,
// //       name: materials.name,
// //       unit: materials.unit,
// //       quantity: memoItems.quantity,
// //       unitPrice: memoItems.unitPrice,
// //       notes: memoItems.notes,
// //     })
// //     .from(memoItems)
// //     .innerJoin(materials, eq(memoItems.materialId, materials.id))
// //     .where(eq(memoItems.memoId, id));
// //   return { ...header, items };
// // }

// // export async function getMemoDetailsByNumber(memoNumber: string) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   const rows = await db
// //     .select({ id: memos.id })
// //     .from(memos)
// //     .where(eq(memos.memoNumber, memoNumber.trim()))
// //     .limit(2);
// //   if (!rows.length) throw new Error("المذكرة غير موجودة.");
// //   if (rows.length > 1)
// //     throw new Error(
// //       "هذا الرقم المتسلسل استُخدم أكثر من مرة بسبب تكرار الدورة من 1 إلى 50. افتح المذكرة المطلوبة من سجل المذكرات."
// //     );
// //   return getMemoDetails(rows[0].id);
// // }

// // export async function updateMemo(input: {
// //   id: number;
// //   classification: MemoClassification;
// //   memoNumber: string;
// //   warehouseId: number;
// //   partyId?: number;
// //   folderNumber?: string;
// //   orderNumber?: string;
// //   orderDate?: Date;
// //   invoiceNumber?: string;
// //   invoiceDate?: Date;
// //   referenceNumber?: string;
// //   memoDate: Date;
// //   notes?: string;
// //   updatedBy: number;
// //   items: Array<{
// //     materialId: number;
// //     quantity: number;
// //     unitPrice?: number;
// //     notes?: string;
// //   }>;
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   if (!input.items.length)
// //     throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
// //   return db.transaction(async tx => {
// //     const [memo] = await tx
// //       .select({
// //         id: memos.id,
// //         type: memos.type,
// //         status: memos.status,
// //         memoNumber: memos.memoNumber,
// //         folderNumber: memos.folderNumber,
// //       })
// //       .from(memos)
// //       .where(eq(memos.id, input.id))
// //       .limit(1);
// //     if (!memo) throw new Error("المذكرة غير موجودة.");
// //     const memoNumber = input.memoNumber.trim();
// //     const folderNumber = input.folderNumber?.trim() || "";
// //     if (!folderNumber)
// //       throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
// //     if (
// //       !/^\d+$/.test(memoNumber) ||
// //       Number(memoNumber) < 1 ||
// //       Number(memoNumber) > MEMOS_PER_FOLDER
// //     )
// //       throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
// //     if (!input.referenceNumber?.trim())
// //       throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
// //     if (input.partyId) {
// //       const [party] = await tx
// //         .select({ type: parties.type })
// //         .from(parties)
// //         .where(eq(parties.id, input.partyId))
// //         .limit(1);
// //       const allowed =
// //         input.classification === "purchase"
// //           ? ["supplier", "both"]
// //           : input.classification === "transfer"
// //             ? ["internal", "both"]
// //             : ["recipient", "internal", "both"];
// //       if (!party || !allowed.includes(party.type))
// //         throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
// //     }
// //     const otherMemoRows = await tx
// //       .select({
// //         memoNumber: memos.memoNumber,
// //         itemCount: count(memoItems.id),
// //         type: memos.type,
// //         notes: memos.notes,
// //       })
// //       .from(memos)
// //       .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
// //       .where(
// //         and(
// //           eq(memos.folderNumber, folderNumber),
// //           sql`${memos.id} <> ${input.id}`
// //         )
// //       )
// //       .groupBy(memos.id);
// //     // تداخل الصفحات يُفحص ضمن اتجاه المذكرة كله في المجلد، لأن قيد قاعدة
// //     // البيانات على (الاتجاه، المجلد، الرقم) لا يميّز بين التصنيفات.
// //     const otherMemos = otherMemoRows.filter(row => row.type === memo.type);
// //     const updatedPageCount = memoPageCount(input.items.length);
// //     if (!memoSerialRangeFits(Number(memoNumber), updatedPageCount))
// //       throw new Error(`عدد صفحات المذكرة يتجاوز الحد الأقصى للمجلد (${MEMOS_PER_FOLDER}).`);
// //     const [currentItemsCount] = await tx
// //       .select({ itemCount: count(memoItems.id) })
// //       .from(memoItems)
// //       .where(eq(memoItems.memoId, input.id))
// //       .groupBy(memoItems.memoId);
// //     const samePageRange =
// //       memo.memoNumber === memoNumber &&
// //       (memo.folderNumber ?? "") === folderNumber &&
// //       memoPageCount(Number(currentItemsCount?.itemCount ?? 0)) ===
// //         updatedPageCount;
// //     if (
// //       otherMemos.some(row =>
// //         memoSerialRangesOverlap(
// //           Number(memoNumber),
// //           updatedPageCount,
// //           Number(row.memoNumber),
// //           memoPageCount(Number(row.itemCount))
// //         )
// //       ) && !samePageRange
// //     )
// //       throw new Error("تعديل المواد يتداخل مع أرقام صفحات مذكرة أخرى في المجلد.");
// //     const financialNumber = input.referenceNumber?.trim() || null;
// //     const oldMovements = await tx
// //       .select()
// //       .from(stockMovements)
// //       .where(eq(stockMovements.memoId, input.id))
// //       .for("update");
// //     for (const movement of oldMovements) {
// //       const [balance] = await tx
// //         .select()
// //         .from(inventoryBalances)
// //         .where(
// //           and(
// //             eq(inventoryBalances.materialId, movement.materialId),
// //             eq(inventoryBalances.warehouseId, movement.warehouseId),
// //             movement.partyId === null
// //               ? sql`${inventoryBalances.partyId} IS NULL`
// //               : eq(inventoryBalances.partyId, movement.partyId)
// //           )
// //         )
// //         .limit(1)
// //         .for("update");
// //       if (balance) {
// //         await tx
// //           .update(inventoryBalances)
// //           .set({
// //             onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
// //           })
// //           .where(eq(inventoryBalances.id, balance.id));
// //       }
// //     }
// //     await tx.delete(stockMovements).where(eq(stockMovements.memoId, input.id));
// //     await tx
// //       .update(memos)
// //       .set({
// //         memoNumber: input.memoNumber.trim(),
// //         warehouseId: input.warehouseId,
// //         partyId: input.partyId ?? null,
// //         folderNumber: folderNumber || null,
// //         orderNumber: input.orderNumber?.trim() || null,
// //         orderDate: input.orderDate ?? null,
// //         invoiceNumber: input.invoiceNumber?.trim() || null,
// //         invoiceDate: input.invoiceDate ?? null,
// //         referenceNumber: financialNumber,
// //         memoDate: input.memoDate,
// //         notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
// //       })
// //       .where(eq(memos.id, input.id));
// //     await tx.delete(memoItems).where(eq(memoItems.memoId, input.id));
// //     await tx.insert(memoItems).values(
// //       input.items.map(item => ({
// //         memoId: input.id,
// //         materialId: item.materialId,
// //         quantity: String(item.quantity),
// //         unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
// //         notes: item.notes?.trim() || null,
// //       }))
// //     );
// //     const updatedItems = await tx
// //       .select()
// //       .from(memoItems)
// //       .where(eq(memoItems.memoId, input.id));
// //     for (const item of updatedItems) {
// //       const quantity = Number(item.quantity);
// //       const [balance] = await tx
// //         .select()
// //         .from(inventoryBalances)
// //         .where(
// //           and(
// //             eq(inventoryBalances.materialId, item.materialId),
// //             eq(inventoryBalances.warehouseId, input.warehouseId)
// //           )
// //         )
// //         .limit(1)
// //         .for("update");
// //       if (memo.type === "outbound" && (!balance || Number(balance.onHandQuantity) < quantity)) {
// //         const [material] = await tx
// //           .select({ name: materials.name, code: materials.code })
// //           .from(materials)
// //           .where(eq(materials.id, item.materialId))
// //           .limit(1);
// //         const available = Number(balance?.onHandQuantity ?? 0);
// //         throw new Error(
// //           `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
// //         );
// //       }
// //       if (balance) {
// //         const updatedQuantity = memo.type === "inbound"
// //           ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
// //           : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
// //         await tx.update(inventoryBalances).set({ onHandQuantity: updatedQuantity }).where(eq(inventoryBalances.id, balance.id));
// //       } else {
// //         await tx.insert(inventoryBalances).values({
// //           materialId: item.materialId,
// //           warehouseId: input.warehouseId,
// //           partyId: input.partyId ?? null,
// //           openingQuantity: "0",
// //           onHandQuantity: String(memo.type === "inbound" ? quantity : -quantity),
// //           reservedQuantity: "0",
// //         });
// //       }
// //       await tx.insert(stockMovements).values({
// //         materialId: item.materialId,
// //         warehouseId: input.warehouseId,
// //         partyId: input.partyId ?? null,
// //         memoId: input.id,
// //         memoItemId: item.id,
// //         movementType: memo.type,
// //         quantityIn: String(memo.type === "inbound" ? quantity : 0),
// //         quantityOut: String(memo.type === "outbound" ? quantity : 0),
// //         occurredAt: input.memoDate,
// //         createdBy: input.updatedBy,
// //       });
// //     }
// //     await writeAdminAudit(tx, {
// //       actorId: input.updatedBy,
// //       action: "memo_created",
// //       entityType: "memo",
// //       entityId: input.id,
// //       entityLabel: input.memoNumber.trim(),
// //       details: `تعديل المذكرة: تحديث الرأس واستبدال ${input.items.length} مادة.`,
// //     });
// //     return { success: true as const, id: input.id };
// //   });
// // }

// // export async function cancelMemo(id: number, cancelledBy: number) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const [memo] = await tx
// //       .select({
// //         id: memos.id,
// //         memoNumber: memos.memoNumber,
// //         status: memos.status,
// //         notes: memos.notes,
// //       })
// //       .from(memos)
// //       .where(eq(memos.id, id))
// //       .limit(1);
// //     if (!memo) throw new Error("المذكرة غير موجودة.");
// //     if (memo.status === "approved")
// //       throw new Error(
// //         "لا يمكن إلغاء مذكرة معتمدة؛ حفاظًا على سلامة الرصيد والحركة التاريخية."
// //       );
// //     await tx
// //       .update(memos)
// //       .set({
// //         status: "cancelled",
// //         reviewedBy: cancelledBy,
// //         reviewedAt: new Date(),
// //         notes: `${memo.notes || ""}${memo.notes ? " — " : ""}أُلغيت إداريًا دون حذف السجل.`,
// //       })
// //       .where(eq(memos.id, id));
// //     await writeAdminAudit(tx, {
// //       actorId: cancelledBy,
// //       action: "memo_cancelled",
// //       entityType: "memo",
// //       entityId: id,
// //       entityLabel: memo.memoNumber,
// //       details: "إلغاء إداري للمذكرة من دون حذف سجلها.",
// //     });
// //     return { success: true as const };
// //   });
// // }

// // export async function listInventoryBalances(options?: {
// //   fromDate?: Date;
// //   toDate?: Date;
// //   search?: string;
// //   limit?: number;
// //   offset?: number;
// //   onlyMoved?: boolean;
// // }) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const limit = options?.limit ?? 10_000;
// //   const term = options?.search?.trim();
// //   const materialSearch = term
// //     ? or(
// //       like(materials.code, `%${term}%`),
// //       like(materials.name, `%${term}%`),
// //       like(materials.barcode, `%${term}%`)
// //     )
// //     : undefined;
// //   const pageMaterials = await db
// //     .select({
// //       id: materials.id,
// //       code: materials.code,
// //       name: materials.name,
// //       description: materials.description,
// //       unit: materials.unit,
// //       minimumStock: materials.minimumStock,
// //     })
// //     .from(materials)
// //     .where(materialSearch)
// //     .orderBy(materials.code, materials.id)
// //     .limit(limit)
// //     .offset(options?.offset ?? 0);
// //   if (!pageMaterials.length) return [];

// //   const materialIds = pageMaterials.map(material => material.id);
// //   const movementFilters = [inArray(stockMovements.materialId, materialIds)];
// //   if (options?.fromDate)
// //     movementFilters.push(gte(stockMovements.occurredAt, options.fromDate));
// //   if (options?.toDate)
// //     movementFilters.push(lte(stockMovements.occurredAt, options.toDate));
// //   const openingMovementFilters = [
// //     inArray(stockMovements.materialId, materialIds),
// //   ];
// //   if (options?.fromDate)
// //     openingMovementFilters.push(
// //       lt(stockMovements.occurredAt, options.fromDate)
// //     );
// //   const [balanceRows, movementRows, openingMovementRows] = await Promise.all([
// //     db
// //       .select({
// //         id: inventoryBalances.id,
// //         materialId: inventoryBalances.materialId,
// //         warehouseId: inventoryBalances.warehouseId,
// //         partyId: inventoryBalances.partyId,
// //         openingQuantity: inventoryBalances.openingQuantity,
// //         onHandQuantity: inventoryBalances.onHandQuantity,
// //         warehouseName: warehouses.name,
// //         partyName: parties.name,
// //       })
// //       .from(inventoryBalances)
// //       .leftJoin(warehouses, eq(inventoryBalances.warehouseId, warehouses.id))
// //       .leftJoin(parties, eq(inventoryBalances.partyId, parties.id))
// //       .where(inArray(inventoryBalances.materialId, materialIds)),
// //     db
// //       .select({
// //         materialId: stockMovements.materialId,
// //         movementType: stockMovements.movementType,
// //         quantityIn: stockMovements.quantityIn,
// //         quantityOut: stockMovements.quantityOut,
// //         notes: memos.notes,
// //       })
// //       .from(stockMovements)
// //       .leftJoin(memos, eq(stockMovements.memoId, memos.id))
// //       .where(and(...movementFilters)),
// //     db
// //       .select({
// //         materialId: stockMovements.materialId,
// //         quantityIn: stockMovements.quantityIn,
// //         quantityOut: stockMovements.quantityOut,
// //       })
// //       .from(stockMovements)
// //       .where(and(...openingMovementFilters)),
// //   ]);

// //   const inventoryRows = pageMaterials.map(material => {
// //       const balances = balanceRows.filter(
// //         row => row.materialId === material.id
// //       );
// //       const movements = movementRows.filter(
// //         row => row.materialId === material.id
// //       );
// //       const openingMovements = openingMovementRows.filter(
// //         row => row.materialId === material.id
// //       );
// //       const quantities = movements.reduce(
// //         (total, row) => {
// //           const quantityIn = Number(row.quantityIn ?? 0);
// //           const quantityOut = Number(row.quantityOut ?? 0);
// //           const notes = row.notes ?? "";
// //           if (
// //             row.movementType === "inbound" ||
// //             row.movementType === "transfer_in"
// //           )
// //             total.inbound += quantityIn;
// //           if (
// //             row.movementType === "outbound" ||
// //             row.movementType === "transfer_out"
// //           )
// //             total.outbound += quantityOut;
// //           if (row.movementType === "inbound" && notes.includes("استلام"))
// //             total.receipt += quantityIn;
// //           if (
// //             row.movementType === "inbound" &&
// //             (notes.includes("إدخال") || notes.includes("إرجاع"))
// //           )
// //             total.returned += quantityIn;
// //           return total;
// //         },
// //         { inbound: 0, outbound: 0, receipt: 0, returned: 0 }
// //       );
// //       const locations = Array.from(
// //         new Set(
// //           balances
// //             .map(row => row.partyName || row.warehouseName)
// //             .filter(Boolean)
// //         )
// //       );
// //       const firstBalance = balances[0];
// //       const storedOpeningQuantity = balances.reduce(
// //         (total, row) => total + Number(row.openingQuantity ?? 0),
// //         0
// //       );
// //       const openingQuantity =
// //         storedOpeningQuantity +
// //         (options?.fromDate
// //           ? openingMovements.reduce(
// //             (total, row) =>
// //               total +
// //               Number(row.quantityIn ?? 0) -
// //               Number(row.quantityOut ?? 0),
// //             0
// //           )
// //           : 0);
// //       const periodInbound = movements.reduce(
// //         (total, row) => total + Number(row.quantityIn ?? 0),
// //         0
// //       );
// //       const periodOutbound = movements.reduce(
// //         (total, row) => total + Number(row.quantityOut ?? 0),
// //         0
// //       );
// //       const remainingQuantity =
// //         openingQuantity + periodInbound - periodOutbound;
// //       return {
// //         id: firstBalance?.id ?? -material.id,
// //         materialId: material.id,
// //         materialIds: [material.id],
// //         warehouseId: firstBalance?.warehouseId ?? 0,
// //         partyId: firstBalance?.partyId ?? null,
// //         code: material.code,
// //         name: material.name,
// //         description: material.description,
// //         unit: material.unit,
// //         openingQuantity: String(openingQuantity),
// //         onHandQuantity: String(remainingQuantity),
// //         minimumStock: material.minimumStock,
// //         warehouseName:
// //           locations.length <= 1
// //             ? (locations[0] ?? "")
// //             : "متعدد الجهات / المستودعات",
// //         partyName: null,
// //         inboundQuantity: String(quantities.inbound),
// //         receiptQuantity: String(quantities.receipt),
// //         returnQuantity: String(quantities.returned),
// //         outboundQuantity: String(quantities.outbound),
// //       };
// //     // الجرد السنوي يعرض كل مادة لها رصيد تاريخي متبقٍ حتى تاريخ النهاية، حتى لو لم تتحرك خلال السنة.
// //   });
// //   return mergeInventoryRowsByMaterialCode(inventoryRows).filter(
// //     row => Number(row.onHandQuantity) > 0
// //   );
// // }

// // export async function listInventoryBalancePage(options?: {
// //   fromDate?: Date;
// //   toDate?: Date;
// //   search?: string;
// //   limit?: number;
// //   offset?: number;
// // }) {
// //   const db = await getDb();
// //   if (!db) return { rows: [], hasMore: false, total: 0 };
// //   const pageSize = Math.min(Math.max(options?.limit ?? 20, 1), 100);
// //   const offset = options?.offset ?? 0;
// //   const allRows = await listInventoryBalances({
// //     ...options,
// //     limit: 20_000,
// //     offset: 0,
// //   });
// //   const total = allRows.length;
// //   const rows = allRows.slice(offset, offset + pageSize);
// //   return { rows, hasMore: offset + rows.length < total, total };
// // }

// // export async function getMaterialWarehouseBalance(input: {
// //   materialId?: number;
// //   warehouseId?: number;
// //   allowedWarehouseIds?: number[] | null;
// // }) {
// //   if (!input.materialId || !input.warehouseId) return null;
// //   if (
// //     Array.isArray(input.allowedWarehouseIds) &&
// //     !input.allowedWarehouseIds.includes(input.warehouseId)
// //   ) {
// //     return null;
// //   }
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   const [[material], [warehouse], [balance]] = await Promise.all([
// //     db
// //       .select({
// //         id: materials.id,
// //         code: materials.code,
// //         name: materials.name,
// //         unit: materials.unit,
// //       })
// //       .from(materials)
// //       .where(eq(materials.id, input.materialId))
// //       .limit(1),
// //     db
// //       .select({ id: warehouses.id, name: warehouses.name })
// //       .from(warehouses)
// //       .where(eq(warehouses.id, input.warehouseId))
// //       .limit(1),
// //     db
// //       .select({
// //         quantity: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
// //       })
// //       .from(inventoryBalances)
// //       .where(
// //         and(
// //           eq(inventoryBalances.materialId, input.materialId),
// //           eq(inventoryBalances.warehouseId, input.warehouseId)
// //         )
// //       ),
// //   ]);
// //   if (!material || !warehouse) return null;
// //   return {
// //     materialId: material.id,
// //     materialCode: material.code,
// //     materialName: material.name,
// //     unit: material.unit,
// //     warehouseId: warehouse.id,
// //     warehouseName: warehouse.name,
// //     quantity: String(balance?.quantity ?? "0"),
// //   };
// // }

// // export async function getMaterialWarehouseCostEstimate(input: {
// //   materialId: number;
// //   warehouseId: number;
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   const [latestPurchase] = await db
// //     .select({
// //       unitPrice: memoItems.unitPrice,
// //       memoNumber: memos.memoNumber,
// //       memoDate: memos.memoDate,
// //     })
// //     .from(memoItems)
// //     .innerJoin(memos, eq(memoItems.memoId, memos.id))
// //     .where(
// //       and(
// //         eq(memoItems.materialId, input.materialId),
// //         eq(memos.warehouseId, input.warehouseId),
// //         eq(memos.type, "inbound"),
// //         eq(memos.status, "approved"),
// //         gt(memos.id, 0),
// //         sql`${memoItems.unitPrice} IS NOT NULL`,
// //         sql`(${memos.notes} IS NULL OR (${memos.notes} NOT LIKE '%إدخال مواد قديمة%' AND ${memos.notes} NOT LIKE '%إرجاع%' AND ${memos.notes} NOT LIKE '%مرتجع%'))`
// //       )
// //     )
// //     .orderBy(desc(memos.memoDate), desc(memos.id), desc(memoItems.id))
// //     .limit(1);
// //   return latestPurchase ?? null;
// // }

// // export async function getMaterialCard(input: {
// //   materialId: number;
// //   materialIds?: number[];
// //   warehouseId?: number;
// //   warehouseIds?: number[];
// //   partyId?: number | null;
// // }) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   const materialIds = Array.from(
// //     new Set([input.materialId, ...(input.materialIds ?? [])])
// //   );
// //   const hasLocationScope = input.warehouseId !== undefined || input.warehouseIds !== undefined;
// //   const balanceWarehouseFilters = input.warehouseId !== undefined
// //     ? [eq(inventoryBalances.warehouseId, input.warehouseId)]
// //     : input.warehouseIds !== undefined
// //       ? [inArray(inventoryBalances.warehouseId, input.warehouseIds)]
// //       : [];
// //   const movementWarehouseFilters = input.warehouseId !== undefined
// //     ? [eq(stockMovements.warehouseId, input.warehouseId)]
// //     : input.warehouseIds !== undefined
// //       ? [inArray(stockMovements.warehouseId, input.warehouseIds)]
// //       : [];
// //   const balancePartyFilters = input.partyId !== undefined
// //     ? [sql`${inventoryBalances.partyId} <=> ${input.partyId}`]
// //     : [];
// //   const movementPartyFilters = input.partyId !== undefined
// //     ? [sql`${stockMovements.partyId} <=> ${input.partyId}`]
// //     : [];
// //   const balances = await db
// //     .select({
// //       id: inventoryBalances.id,
// //       openingQuantity: inventoryBalances.openingQuantity,
// //     })
// //     .from(inventoryBalances)
// //     .where(and(
// //       inArray(inventoryBalances.materialId, materialIds),
// //       ...balanceWarehouseFilters,
// //       ...balancePartyFilters,
// //     ));
// //   const [material] = await db
// //     .select({
// //       code: materials.code,
// //       name: materials.name,
// //       description: materials.description,
// //       unit: materials.unit,
// //       minimumStock: materials.minimumStock,
// //     })
// //     .from(materials)
// //     .where(eq(materials.id, input.materialId))
// //     .limit(1);
// //   if (!material) throw new Error("لم يُعثر على المادة المحددة.");
// //   const movementFields = {
// //     memoNumber: memos.memoNumber,
// //     sourceMemoNumber: memos.sourceMemoNumber,
// //     folderNumber: memos.folderNumber,
// //     memoDate: memos.memoDate,
// //     occurredAt: stockMovements.occurredAt,
// //     movementType: stockMovements.movementType,
// //     quantityIn: stockMovements.quantityIn,
// //     quantityOut: stockMovements.quantityOut,
// //     partyName: parties.name,
// //     // ملاحظات البطاقة تخص بند المادة في المذكرة، لا ملاحظات رأس المذكرة أو تصنيفها.
// //     // للبيانات القديمة التي لا تحمل memoItemId نبحث عن بند المذكرة نفسها.
// //     notes: sql<string | null>`COALESCE(
// //       NULLIF(${memoItems.notes}, ''),
// //       NULLIF((
// //         SELECT fallbackItem.notes
// //         FROM memoItems AS fallbackItem
// //         WHERE fallbackItem.memoId = ${stockMovements.memoId}
// //           AND fallbackItem.materialId = ${stockMovements.materialId}
// //           AND ${stockMovements.memoItemId} IS NULL
// //           AND fallbackItem.notes IS NOT NULL
// //           AND TRIM(fallbackItem.notes) <> ''
// //         ORDER BY
// //           CASE
// //             WHEN fallbackItem.quantity = CASE
// //               WHEN ${stockMovements.quantityIn} > 0 THEN ${stockMovements.quantityIn}
// //               ELSE ${stockMovements.quantityOut}
// //             END
// //             THEN 0
// //             ELSE 1
// //           END,
// //           fallbackItem.id
// //         LIMIT 1
// //       ), '')
// //     )`,
// //   };
// //   const movementBase = [
// //     inArray(stockMovements.materialId, materialIds),
// //     ...movementWarehouseFilters,
// //   ];
// //   const scopedMovements = await db
// //     .select(movementFields)
// //     .from(stockMovements)
// //     .leftJoin(memos, eq(stockMovements.memoId, memos.id))
// //     .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
// //     .leftJoin(parties, eq(stockMovements.partyId, parties.id))
// //     .where(
// //       and(...movementBase, ...movementPartyFilters)
// //     )
// //     .orderBy(stockMovements.occurredAt, stockMovements.id);
// //   // بعض الأرصدة التاريخية لا تحمل الجهة نفسها الموجودة على حركة المذكرة؛ لا نترك بطاقة المادة فارغة عند وجود حركات صحيحة للمادة والمستودع.
// //   const movements =
// //     scopedMovements.length > 0
// //       ? scopedMovements
// //       : await db
// //         .select(movementFields)
// //         .from(stockMovements)
// //         .leftJoin(memos, eq(stockMovements.memoId, memos.id))
// //         .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
// //         .leftJoin(parties, eq(stockMovements.partyId, parties.id))
// //         .where(and(...movementBase))
// //         .orderBy(stockMovements.occurredAt, stockMovements.id);
// //   return {
// //     cardNumber: hasLocationScope ? (balances[0]?.id ?? null) : null,
// //     openingQuantity: String(
// //       balances.reduce(
// //         (total, balance) => total + Number(balance.openingQuantity ?? 0),
// //         0
// //       )
// //     ),
// //     ...material,
// //     movements,
// //   };
// // }

// // export const dbSql = sql;

// // export async function deleteMemo(
// //   id: number,
// //   deletedBy: number,
// //   actorRole?: string
// // ) {
// //   const db = await getDb();
// //   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
// //   return db.transaction(async tx => {
// //     const [memo] = await tx
// //       .select({
// //         id: memos.id,
// //         status: memos.status,
// //         createdBy: memos.createdBy,
// //         memoNumber: memos.memoNumber,
// //       })
// //       .from(memos)
// //       .where(eq(memos.id, id))
// //       .limit(1);
// //     if (!memo) throw new Error("المذكرة غير موجودة.");
// //     // الأدمن يحذف أي مذكرة مهما كانت حالتها (مع عكس حركات المخزون وتسجيل
// //     // العملية في سجل الحركات). باقي الأدوار: المسودات فقط.
// //     if (memo.status !== "draft" && actorRole !== "admin")
// //       throw new Error(
// //         "لا يمكن حذف مذكرة مرحّلة أو معتمدة إلا بحساب مدير؛ الحذف لغير المدير متاح للمسودات فقط حفاظًا على سلامة الرصيد والسجل التاريخي."
// //       );
// //     const movements = await tx
// //       .select()
// //       .from(stockMovements)
// //       .where(eq(stockMovements.memoId, id))
// //       .for("update");
// //     for (const movement of movements) {
// //       const [balance] = await tx
// //         .select()
// //         .from(inventoryBalances)
// //         .where(
// //           and(
// //             eq(inventoryBalances.materialId, movement.materialId),
// //             eq(inventoryBalances.warehouseId, movement.warehouseId),
// //             movement.partyId === null
// //               ? sql`${inventoryBalances.partyId} IS NULL`
// //               : eq(inventoryBalances.partyId, movement.partyId)
// //           )
// //         )
// //         .limit(1)
// //         .for("update");
// //       if (balance) {
// //         await tx
// //           .update(inventoryBalances)
// //           .set({
// //             onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
// //           })
// //           .where(eq(inventoryBalances.id, balance.id));
// //       }
// //     }
// //     await tx.delete(stockMovements).where(eq(stockMovements.memoId, id));
// //     await tx.delete(memoItems).where(eq(memoItems.memoId, id));
// //     await tx
// //       .delete(memoReconciliations)
// //       .where(eq(memoReconciliations.memoId, id));
// //     await tx.delete(memos).where(eq(memos.id, id));
// //     await tx.insert(adminAuditLogs).values({
// //       actorId: deletedBy,
// //       action: "memo_deleted",
// //       entityType: "memo",
// //       entityId: id,
// //       entityLabel: memo.memoNumber,
// //       details: `حذف مذكرة بحالة ${memo.status} نهائيًا مع عكس ${movements.length} حركة مخزون على الأرصدة${actorRole === "admin" && memo.status !== "draft" ? " (حذف مدير لمذكرة مرحّلة)" : ""}.`,
// //     });
// //     return { success: true as const, deletedBy };
// //   });
// // }

// // export async function listCoordinationIncoming(warehouseIds?: number[] | null) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const rows = await db
// //     .select({
// //       id: memos.id,
// //       memoNumber: memos.memoNumber,
// //       memoDate: memos.memoDate,
// //       status: memos.status,
// //       warehouseId: memos.warehouseId,
// //       warehouseName: warehouses.name,
// //       relatedMemoId: memos.relatedMemoId,
// //       notes: memos.notes,
// //     })
// //     .from(memos)
// //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// //     .where(
// //       and(
// //         eq(memos.type, "inbound"),
// //         eq(warehouses.name, "مستودع المنسقات"),
// //         like(memos.notes, "إدخال تلقائي للمواد القديمة%")
// //       )
// //     )
// //     .orderBy(desc(memos.memoDate), desc(memos.id));
// //   if (!rows.length) return [];

// //   const sourceIds = rows
// //     .map(row => row.relatedMemoId)
// //     .filter((id): id is number => id !== null && id > 0);
// //   const sources = sourceIds.length
// //     ? await db
// //       .select({
// //         id: memos.id,
// //         memoNumber: memos.memoNumber,
// //         warehouseId: memos.warehouseId,
// //         warehouseName: warehouses.name,
// //       })
// //       .from(memos)
// //       .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// //       .where(inArray(memos.id, sourceIds))
// //     : [];
// //   const sourceById = new Map(sources.map(row => [row.id, row]));

// //   return rows
// //     .filter(row => {
// //       const source = row.relatedMemoId
// //         ? sourceById.get(row.relatedMemoId)
// //         : undefined;
// //       return (
// //         source !== undefined &&
// //         (warehouseIds == null || warehouseIds.includes(source.warehouseId))
// //       );
// //     })
// //     .map(row => ({
// //       ...row,
// //       source: row.relatedMemoId
// //         ? sourceById.get(row.relatedMemoId) ?? null
// //         : null,
// //     }));
// // }

// // export async function listFinanceReconciliationSummary(warehouseIds?: number[] | null) {
// //   const db = await getDb();
// //   if (!db) return [];
// //   const conditions = warehouseIds?.length
// //     ? [inArray(memos.warehouseId, warehouseIds)]
// //     : [];
// //   return db
// //     .select({
// //       reconciliationId: memoReconciliations.id,
// //       status: memoReconciliations.status,
// //       differenceAmount: memoReconciliations.differenceAmount,
// //       matchedAt: memoReconciliations.matchedAt,
// //       memoId: memos.id,
// //       memoNumber: memos.memoNumber,
// //       sourceMemoNumber: memos.sourceMemoNumber,
// //       memoDate: memos.memoDate,
// //       invoiceNumber: memos.invoiceNumber,
// //       warehouseId: memos.warehouseId,
// //       warehouseName: warehouses.name,
// //       financialEntryId: financialEntries.id,
// //       entryNumber: financialEntries.entryNumber,
// //       disbursementNumber: financialEntries.disbursementNumber,
// //       receiptMemoNumber: financialEntries.receiptMemoNumber,
// //       financialAmount: financialEntries.amount,
// //     })
// //     .from(memoReconciliations)
// //     .innerJoin(memos, eq(memoReconciliations.memoId, memos.id))
// //     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
// //     .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
// //     .where(conditions.length ? and(...conditions) : undefined)
// //     .orderBy(desc(memoReconciliations.matchedAt), desc(memoReconciliations.id));
// // }




// import { randomUUID } from "node:crypto";
// import {
//   and,
//   count,
//   desc,
//   eq,
//   gt,
//   gte,
//   inArray,
//   isNotNull,
//   like,
//   lt,
//   lte,
//   ne,
//   or,
//   sql,
// } from "drizzle-orm";
// import { drizzle } from "drizzle-orm/mysql2";
// import {
//   InsertUser,
//   adminAuditLogs,
//   financialEntries,
//   colleges,
//   inventoryBalances,
//   materials,
//   memoItems,
//   memos,
//   memoReconciliations,
//   parties,
//   stockMovements,
//   users,
//   userWarehouses,
//   warehouses,
// } from "../drizzle/schema";
// import {
//   MEMOS_PER_FOLDER,
//   memoPageCount,
//   memoSerialRangeFits,
//   memoSerialRangesOverlap,
//   nextAvailableMemoSerial,
// } from "../shared/memoSerial";
// import { classifyMemo } from "../shared/memoClassification";
// import { ENV } from "./_core/env";
// import {
//   groupMaterialsByCode,
//   mergeInventoryRowsByMaterialCode,
// } from "./materialIdentity";
// import { hashLocalPassword, isValidUsername, normalizeUsername } from "./localAuth";
// import { assertRoleChangeAllowed } from "./userRoles";
// let _db: ReturnType<typeof drizzle> | null = null;
// export async function getDb() {
//   if (!_db && process.env.DATABASE_URL) {
//     try {
//       _db = drizzle(process.env.DATABASE_URL);
//     } catch (error) {
//       console.warn("[Database] Failed to connect:", error);
//       _db = null;
//     }
//   }
//   return _db;
// }

// export async function upsertUser(user: InsertUser): Promise<void> {
//   if (!user.openId) throw new Error("User openId is required for upsert");
//   const db = await getDb();
//   if (!db) return;

//   const [existing] = await db
//     .select({ id: users.id, name: users.name })
//     .from(users)
//     .where(eq(users.openId, user.openId))
//     .limit(1);
//   const incomingName = typeof user.name === "string" ? user.name.trim() : "";
//   const safeName = incomingName || existing?.name?.trim() || "";
//   if (!safeName) throw new Error("لا يمكن حفظ المستخدم لأن اسمه غير متوفر.");

//   const values: InsertUser = {
//     openId: user.openId,
//     name: safeName,
//     lastSignedIn: new Date(),
//   };
//   const updateSet: Record<string, unknown> = {
//     name: safeName,
//     lastSignedIn: new Date(),
//   };
//   for (const field of ["email", "loginMethod"] as const) {
//     if (user[field] !== undefined) {
//       values[field] = user[field] ?? null;
//       updateSet[field] = user[field] ?? null;
//     }
//   }
//   if (user.role !== undefined) {
//     values.role = user.role;
//     updateSet.role = user.role;
//   } else if (user.openId === ENV.ownerOpenId) {
//     values.role = "admin";
//     updateSet.role = "admin";
//   }

//   await db
//     .insert(users)
//     .values(values)
//     .onDuplicateKeyUpdate({ set: updateSet });
// }

// export async function getUserByOpenId(openId: string) {
//   const db = await getDb();
//   if (!db) return undefined;
//   const result = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       email: users.email,
//       username: users.username,
//       authVersion: users.authVersion,
//       loginMethod: users.loginMethod,
//       role: users.role,
//       createdAt: users.createdAt,
//       updatedAt: users.updatedAt,
//       lastSignedIn: users.lastSignedIn,
//     })
//     .from(users)
//     .where(eq(users.openId, openId))
//     .limit(1);
//   return result[0];
// }

// /** تحديث آخر دخول للمستخدم الموجود فقط؛ لا ينشئ سجلاً جديداً. */
// export async function touchUserLastSignedIn(openId: string) {
//   const db = await getDb();
//   if (!db) return;
//   await db
//     .update(users)
//     .set({ lastSignedIn: new Date() })
//     .where(eq(users.openId, openId));
// }

// export async function getUserById(id: number) {
//   const db = await getDb();
//   if (!db) return undefined;
//   const result = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       email: users.email,
//       username: users.username,
//       authVersion: users.authVersion,
//       loginMethod: users.loginMethod,
//       role: users.role,
//       createdAt: users.createdAt,
//       updatedAt: users.updatedAt,
//       lastSignedIn: users.lastSignedIn,
//     })
//     .from(users)
//     .where(eq(users.id, id))
//     .limit(1);
//   return result[0];
// }

// export async function getUserCredentialByUsername(username: string) {
//   const db = await getDb();
//   if (!db) return undefined;
//   const [result] = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       role: users.role,
//       username: users.username,
//       passwordHash: users.passwordHash,
//       authVersion: users.authVersion,
//     })
//     .from(users)
//     .where(eq(users.username, normalizeUsername(username)))
//     .limit(1);
//   return result;
// }

// export async function getWarehouseById(id: number) {
//   const db = await getDb();
//   if (!db) return undefined;
//   const result = await db
//     .select({
//       id: warehouses.id,
//       code: warehouses.code,
//       name: warehouses.name,
//       isActive: warehouses.isActive,
//     })
//     .from(warehouses)
//     .where(eq(warehouses.id, id))
//     .limit(1);
//   return result[0];
// }

// export async function listUsers() {
//   const db = await getDb();
//   if (!db) return [];
//   const userRows = await db
//     .select({
//       id: users.id,
//       name: users.name,
//       email: users.email,
//       username: users.username,
//       hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
//       loginMethod: users.loginMethod,
//       role: users.role,
//       createdAt: users.createdAt,
//       lastSignedIn: users.lastSignedIn,
//     })
//     .from(users)
//     .orderBy(desc(users.lastSignedIn), desc(users.id));
//   const assignments = await db
//     .select({
//       userId: userWarehouses.userId,
//       warehouseId: warehouses.id,
//       warehouseName: warehouses.name,
//       isActive: warehouses.isActive,
//     })
//     .from(userWarehouses)
//     .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
//     .orderBy(warehouses.name);
//   const byUser = new Map<number, typeof assignments>();
//   for (const assignment of assignments) {
//     const userAssignments = byUser.get(assignment.userId) ?? [];
//     userAssignments.push(assignment);
//     byUser.set(assignment.userId, userAssignments);
//   }
//   return userRows.map(row => {
//     const userAssignments = byUser.get(row.id) ?? [];
//     const lastAssignment = userAssignments[userAssignments.length - 1];
//     return {
//       ...row,
//       warehouseIds: userAssignments.map(assignment => assignment.warehouseId),
//       warehouseNames: userAssignments.map(assignment =>
//         assignment.isActive ? assignment.warehouseName : `${assignment.warehouseName} (غير نشط)`
//       ),
//       warehouseId: lastAssignment?.warehouseId ?? null,
//       warehouseName: userAssignments.map(assignment => assignment.warehouseName).join("، ") || null,
//     };
//   });
// }

// export async function listUserWarehouses(userId: number) {
//   const db = await getDb();
//   if (!db) return [];
//   return db
//     .select({
//       id: warehouses.id,
//       code: warehouses.code,
//       name: warehouses.name,
//       isActive: warehouses.isActive,
//     })
//     .from(userWarehouses)
//     .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
//     .where(and(eq(userWarehouses.userId, userId), eq(warehouses.isActive, true)))
//     .orderBy(warehouses.name);
// }

// export async function createLocalUser(input: {
//   name: string;
//   email?: string;
//   username: string;
//   password: string;
//   role: import("../drizzle/schema").WarehouseRole;
//   warehouseIds: number[];
//   actorId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (!isValidUsername(input.username))
//     throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
//   const username = normalizeUsername(input.username);
//   const warehouseIds = Array.from(new Set(input.warehouseIds));
//   if (input.role !== "admin" && warehouseIds.length === 0)
//     throw new Error("يجب إسناد مستودع واحد على الأقل لهذا الدور.");
//   const assignedWarehouses = warehouseIds.length
//     ? await db
//       .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
//       .from(warehouses)
//       .where(inArray(warehouses.id, warehouseIds))
//     : [];
//   if (
//     assignedWarehouses.length !== warehouseIds.length ||
//     assignedWarehouses.some(warehouse => !warehouse.isActive)
//   ) {
//     throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
//   }
//   const normalizedEmail = input.email?.trim() || null;
//   if (normalizedEmail) {
//     const [existing] = await db
//       .select({ id: users.id })
//       .from(users)
//       .where(eq(users.email, normalizedEmail))
//       .limit(1);
//     if (existing) throw new Error("يوجد مستخدم بهذا البريد الإلكتروني.");
//   }
//   const [existingUsername] = await db
//     .select({ id: users.id })
//     .from(users)
//     .where(eq(users.username, username))
//     .limit(1);
//   if (existingUsername) throw new Error("اسم المستخدم مستخدم مسبقًا.");
//   const passwordHash = await hashLocalPassword(input.password);
//   return db.transaction(async tx => {
//     const result = await tx.insert(users).values({
//       openId: `local-${randomUUID()}`,
//       name: input.name.trim(),
//       email: normalizedEmail,
//       username,
//       passwordHash,
//       loginMethod: "local",
//       role: input.role,
//     });
//     const id = Number(result[0].insertId);
//     if (warehouseIds.length) {
//       await tx.insert(userWarehouses).values(
//         warehouseIds.map(warehouseId => ({
//           userId: id,
//           warehouseId,
//           assignedBy: input.actorId,
//           assignedAt: new Date(),
//         }))
//       );
//     }
//     await writeAdminAudit(tx, {
//       actorId: input.actorId,
//       action: "user_created",
//       entityType: "user",
//       entityId: id,
//       entityLabel: input.name.trim() || username,
//       details: `إضافة حساب محلي ${username} بالدور ${input.role} وإسناد المستودعات: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "جميع المستودعات (مدير)"}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateUserAccess(input: {
//   id: number;
//   username: string;
//   password?: string;
//   role: import("../drizzle/schema").WarehouseRole;
//   warehouseIds: number[];
//   actorId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (!isValidUsername(input.username))
//     throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
//   const username = normalizeUsername(input.username);
//   const warehouseIds = Array.from(new Set(input.warehouseIds));
//   const [target] = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       role: users.role,
//       username: users.username,
//       loginMethod: users.loginMethod,
//       hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
//     })
//     .from(users)
//     .where(eq(users.id, input.id))
//     .limit(1);
//   if (!target) throw new Error("المستخدم غير موجود.");

//   const currentAssignments = await db
//     .select({ warehouseId: userWarehouses.warehouseId })
//     .from(userWarehouses)
//     .where(eq(userWarehouses.userId, input.id));
//   const currentIds = currentAssignments.map(row => row.warehouseId).sort((a, b) => a - b);
//   const nextIds = [...warehouseIds].sort((a, b) => a - b);
//   const assignmentsChanged =
//     currentIds.length !== nextIds.length ||
//     currentIds.some((warehouseId, index) => warehouseId !== nextIds[index]);

//   if (input.actorId === target.id) {
//     if (input.role !== target.role || assignmentsChanged) {
//       throw new Error("لا يمكنك تغيير دورك أو إسناداتك بنفسك؛ اطلب ذلك من مدير آخر.");
//     }
//   } else {
//     assertRoleChangeAllowed({
//       actorId: input.actorId,
//       targetId: target.id,
//       targetOpenId: target.openId,
//       ownerOpenId: ENV.ownerOpenId,
//       role: input.role,
//     });
//   }

//   const assignedWarehouses = warehouseIds.length
//     ? await db
//       .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
//       .from(warehouses)
//       .where(inArray(warehouses.id, warehouseIds))
//     : [];
//   if (
//     (assignmentsChanged && assignedWarehouses.length !== warehouseIds.length) ||
//     (assignmentsChanged && assignedWarehouses.some(warehouse => !warehouse.isActive))
//   ) {
//     throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
//   }
//   if (
//     input.role !== "admin" &&
//     (warehouseIds.length === 0 || !assignedWarehouses.some(warehouse => warehouse.isActive))
//   ) {
//     throw new Error("يجب إسناد مستودع نشط واحد على الأقل لهذا الدور.");
//   }
//   const [usernameOwner] = await db
//     .select({ id: users.id })
//     .from(users)
//     .where(eq(users.username, username))
//     .limit(1);
//   if (usernameOwner && usernameOwner.id !== target.id)
//     throw new Error("اسم المستخدم مستخدم مسبقًا.");

//   const passwordHash = input.password
//     ? await hashLocalPassword(input.password)
//     : undefined;
//   await db.transaction(async tx => {
//     await tx
//       .update(users)
//       .set({
//         username,
//         role: input.role,
//         loginMethod:
//           passwordHash || target.hasLocalPassword ? "local" : target.loginMethod,
//         ...(passwordHash
//           ? {
//             passwordHash,
//             authVersion: sql`${users.authVersion} + 1`,
//           }
//           : {}),
//       })
//       .where(eq(users.id, input.id));

//     if (assignmentsChanged) {
//       await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
//       if (warehouseIds.length) {
//         await tx.insert(userWarehouses).values(
//           warehouseIds.map(warehouseId => ({
//             userId: input.id,
//             warehouseId,
//             assignedBy: input.actorId,
//             assignedAt: new Date(),
//           }))
//         );
//       }
//     }

//     const details = [
//       `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
//       `المستودعات الجديدة: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "لا يوجد (مدير يرى الجميع)"}`,
//       passwordHash ? "تم تعيين/إعادة تعيين كلمة مرور محلية." : "لم تتغير كلمة المرور.",
//     ].join("؛ ");
//     await writeAdminAudit(tx, {
//       actorId: input.actorId,
//       action: "user_role_changed",
//       entityType: "user",
//       entityId: target.id,
//       entityLabel: target.name ?? username,
//       details,
//     });
//   });
//   return { success: true, passwordChanged: Boolean(passwordHash) } as const;
// }

// export async function updateUserRole(input: {
//   id: number;
//   role: import("../drizzle/schema").WarehouseRole;
//   actorId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const [target] = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       role: users.role,
//     })
//     .from(users)
//     .where(eq(users.id, input.id))
//     .limit(1);
//   if (!target) throw new Error("المستخدم غير موجود.");
//   assertRoleChangeAllowed({
//     actorId: input.actorId,
//     targetId: target.id,
//     targetOpenId: target.openId,
//     ownerOpenId: ENV.ownerOpenId,
//     role: input.role,
//   });
//   await db.transaction(async tx => {
//     await tx
//       .update(users)
//       .set({ role: input.role })
//       .where(eq(users.id, input.id));
//     await tx.insert(adminAuditLogs).values({
//       actorId: input.actorId,
//       action: "user_role_changed",
//       entityType: "user",
//       entityId: target.id,
//       entityLabel: target.name ?? `#${target.id}`,
//       details: `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
//     });
//   });
//   return { success: true } as const;
// }

// export async function updateUserWarehouse(input: {
//   id: number;
//   warehouseId: number;
//   actorId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const warehouse = await getWarehouseById(input.warehouseId);
//   if (!warehouse || !warehouse.isActive) {
//     throw new Error("المستودع المحدد غير موجود أو غير نشط.");
//   }
//   const [target] = await db
//     .select({ id: users.id, openId: users.openId, name: users.name })
//     .from(users)
//     .where(eq(users.id, input.id))
//     .limit(1);
//   if (!target) throw new Error("المستخدم غير موجود.");

//   await db.transaction(async tx => {
//     await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
//     await tx.insert(userWarehouses).values({
//       userId: input.id,
//       warehouseId: input.warehouseId,
//       assignedBy: input.actorId,
//       assignedAt: new Date(),
//     });
//     await tx.insert(adminAuditLogs).values({
//       actorId: input.actorId,
//       action: "user_role_changed",
//       entityType: "user",
//       entityId: target.id,
//       entityLabel: target.name ?? `#${target.id}`,
//       details: `تغيير المستودع المسند إلى: ${warehouse.name} (#${warehouse.id}).`,
//     });
//   });
//   return { success: true } as const;
// }

// export async function listAdminAuditLogs(limit = 200) {
//   const db = await getDb();
//   if (!db) return [];
//   return db
//     .select({
//       id: adminAuditLogs.id,
//       action: adminAuditLogs.action,
//       entityType: adminAuditLogs.entityType,
//       entityId: adminAuditLogs.entityId,
//       entityLabel: adminAuditLogs.entityLabel,
//       details: adminAuditLogs.details,
//       createdAt: adminAuditLogs.createdAt,
//       actorId: users.id,
//       actorName: users.name,
//     })
//     .from(adminAuditLogs)
//     .innerJoin(users, eq(adminAuditLogs.actorId, users.id))
//     .orderBy(desc(adminAuditLogs.createdAt), desc(adminAuditLogs.id))
//     .limit(limit);
// }

// type AdminAuditInput = {
//   actorId: number;
//   action: string;
//   entityType: string;
//   entityId: number;
//   entityLabel: string;
//   details: string;
// };
// async function writeAdminAudit(tx: any, input: AdminAuditInput) {
//   await tx.insert(adminAuditLogs).values(input);
// }

// export async function getWarehouseStatistics(
//   input: {
//     fromDate?: Date;
//     toDate?: Date;
//     allowedWarehouseIds?: number[] | null;
//   } = {}
// ) {
//   const allowedWarehouseIds = input.allowedWarehouseIds ?? null;
//   if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
//     return {
//       topRequested: [],
//       topConsumers: [],
//       peakMonths: [],
//       coordinationDamage: [],
//       criticalMaterials: [],
//     };
//   const db = await getDb();
//   if (!db)
//     return {
//       topRequested: [],
//       topConsumers: [],
//       peakMonths: [],
//       coordinationDamage: [],
//       criticalMaterials: [],
//     };
//   const dateConditions = [
//     ...(input.fromDate ? [gte(memos.memoDate, input.fromDate)] : []),
//     ...(input.toDate ? [lte(memos.memoDate, input.toDate)] : []),
//     ...(allowedWarehouseIds
//       ? [inArray(memos.warehouseId, allowedWarehouseIds)]
//       : []),
//   ];
//   const [outboundRows, inboundRows, balanceRows, movementRows] =
//     await Promise.all([
//       db
//         .select({
//           memoId: memos.id,
//           memoDate: memos.memoDate,
//           partyId: memos.partyId,
//           partyName: parties.name,
//           materialId: materials.id,
//           code: materials.code,
//           name: materials.name,
//           unit: materials.unit,
//           quantity: memoItems.quantity,
//           notes: memos.notes,
//         })
//         .from(memoItems)
//         .innerJoin(memos, eq(memoItems.memoId, memos.id))
//         .innerJoin(materials, eq(memoItems.materialId, materials.id))
//         .leftJoin(parties, eq(memos.partyId, parties.id))
//         .where(
//           and(
//             eq(memos.type, "outbound"),
//             eq(memos.status, "approved"),
//             ...dateConditions
//           )
//         )
//         .limit(50_000),
//       db
//         .select({
//           memoId: memos.id,
//           memoDate: memos.memoDate,
//           materialId: materials.id,
//           quantity: memoItems.quantity,
//         })
//         .from(memoItems)
//         .innerJoin(memos, eq(memoItems.memoId, memos.id))
//         .innerJoin(materials, eq(memoItems.materialId, materials.id))
//         .where(
//           and(
//             eq(memos.type, "inbound"),
//             eq(memos.status, "approved"),
//             ...dateConditions
//           )
//         )
//         .limit(100_000),
//       db
//         .select({
//           materialId: materials.id,
//           code: materials.code,
//           name: materials.name,
//           unit: materials.unit,
//           minimumStock: materials.minimumStock,
//           balance: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
//         })
//         .from(materials)
//         .leftJoin(
//           inventoryBalances,
//           allowedWarehouseIds
//             ? and(
//                 eq(inventoryBalances.materialId, materials.id),
//                 inArray(inventoryBalances.warehouseId, allowedWarehouseIds)
//               )
//             : eq(inventoryBalances.materialId, materials.id)
//         )
//         .where(eq(materials.isActive, true))
//         .groupBy(
//           materials.id,
//           materials.code,
//           materials.name,
//           materials.unit,
//           materials.minimumStock
//         ),
//       db
//         .select({ materialId: stockMovements.materialId })
//         .from(stockMovements)
//         .where(
//           allowedWarehouseIds
//             ? inArray(stockMovements.warehouseId, allowedWarehouseIds)
//             : undefined
//         )
//         .limit(100_000),
//     ]);
//   const isCoordinationOrDamage = (notes: string | null) =>
//     /تركيب|تنسيق|تلف|عطل|إتلاف/.test(notes ?? "");
//   const deliveryRows = outboundRows.filter(
//     row => !isCoordinationOrDamage(row.notes)
//   );
//   const aggregateMaterial = (rows: typeof outboundRows) => {
//     const map = new Map<
//       number,
//       {
//         materialId: number;
//         code: string;
//         name: string;
//         unit: string;
//         quantity: number;
//         memoCount: number;
//       }
//     >();
//     for (const row of rows) {
//       const current = map.get(row.materialId) ?? {
//         materialId: row.materialId,
//         code: row.code,
//         name: row.name,
//         unit: row.unit,
//         quantity: 0,
//         memoCount: 0,
//       };
//       current.quantity += Number(row.quantity ?? 0);
//       current.memoCount += 1;
//       map.set(row.materialId, current);
//     }
//     return Array.from(map.values()).sort(
//       (a, b) => b.quantity - a.quantity || b.memoCount - a.memoCount
//     );
//   };
//   const consumerMap = new Map<
//     number,
//     {
//       partyId: number | null;
//       name: string | null;
//       quantity: number;
//       memoIds: Set<number>;
//     }
//   >();
//   for (const row of deliveryRows) {
//     const key = row.partyId ?? 0;
//     const current = consumerMap.get(key) ?? {
//       partyId: row.partyId,
//       name: row.partyName,
//       quantity: 0,
//       memoIds: new Set<number>(),
//     };
//     current.quantity += Number(row.quantity ?? 0);
//     current.memoIds.add(row.memoId);
//     consumerMap.set(key, current);
//   }
//   const monthMap = new Map<
//     string,
//     { month: string; inbound: number; outbound: number; total: number }
//   >();
//   const addMonth = (
//     date: Date | string,
//     kind: "inbound" | "outbound",
//     quantity: number
//   ) => {
//     const d = new Date(date);
//     const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
//     const current = monthMap.get(month) ?? {
//       month,
//       inbound: 0,
//       outbound: 0,
//       total: 0,
//     };
//     current[kind] += quantity;
//     current.total += quantity;
//     monthMap.set(month, current);
//   };
//   for (const row of inboundRows)
//     addMonth(row.memoDate, "inbound", Number(row.quantity ?? 0));
//   for (const row of deliveryRows)
//     addMonth(row.memoDate, "outbound", Number(row.quantity ?? 0));
//   const movementMaterialIds = new Set(movementRows.map(row => row.materialId));
//   const periodMaterialIds = new Set([
//     ...outboundRows.map(row => row.materialId),
//     ...inboundRows.map(row => row.materialId),
//   ]);
//   const criticalMaterials = balanceRows
//     .map(row => ({
//       materialId: row.materialId,
//       code: row.code,
//       name: row.name,
//       balance: Number(row.balance ?? 0),
//       minimumStock: Number(row.minimumStock ?? 0),
//       isCritical: Number(row.balance ?? 0) <= Number(row.minimumStock ?? 0),
//       isStagnant: !movementMaterialIds.has(row.materialId),
//     }))
//     .filter(
//       row =>
//         ((!input.fromDate && !input.toDate) ||
//           periodMaterialIds.has(row.materialId)) &&
//         (row.isCritical || row.isStagnant) &&
//         row.balance > 0
//     )
//     .sort(
//       (a, b) =>
//         Number(b.isCritical) - Number(a.isCritical) || a.balance - b.balance
//     )
//     .slice(0, 20);
//   return {
//     topRequested: aggregateMaterial(deliveryRows).slice(0, 5),
//     topConsumers: Array.from(consumerMap.values())
//       .map(row => ({
//         partyId: row.partyId,
//         name: row.name,
//         quantity: row.quantity,
//         memoCount: row.memoIds.size,
//       }))
//       .sort((a, b) => b.quantity - a.quantity),
//     peakMonths: Array.from(monthMap.values())
//       .sort((a, b) => b.total - a.total)
//       .slice(0, 12),
//     coordinationDamage: aggregateMaterial(
//       outboundRows.filter(row => isCoordinationOrDamage(row.notes))
//     ).slice(0, 10),
//     criticalMaterials,
//   };
// }

// export async function getDeliveredQuantityStatistics(
//   input: {
//     partyId?: number;
//     materialId?: number;
//     fromDate?: Date;
//     toDate?: Date;
//     allowedWarehouseIds?: number[] | null;
//   } = {}
// ) {
//   if (input.allowedWarehouseIds && input.allowedWarehouseIds.length === 0)
//     return { quantity: 0, memoCount: 0, itemCount: 0 };
//   const db = await getDb();
//   if (!db) return { quantity: 0, memoCount: 0, itemCount: 0 };
//   const conditions = [eq(memos.type, "outbound"), eq(memos.status, "approved")];
//   if (input.partyId) conditions.push(eq(memos.partyId, input.partyId));
//   if (input.materialId)
//     conditions.push(eq(memoItems.materialId, input.materialId));
//   if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
//   if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
//   if (input.allowedWarehouseIds)
//     conditions.push(inArray(memos.warehouseId, input.allowedWarehouseIds));
//   const rows = await db
//     .select({ memoId: memos.id, quantity: memoItems.quantity })
//     .from(memoItems)
//     .innerJoin(memos, eq(memoItems.memoId, memos.id))
//     .where(and(...conditions))
//     .limit(50_000);
//   return {
//     quantity: rows.reduce((total, row) => total + Number(row.quantity ?? 0), 0),
//     memoCount: new Set(rows.map(row => row.memoId)).size,
//     itemCount: rows.length,
//   };
// }
// export async function getWarehouseDashboard(
//   allowedWarehouseIds?: number[] | null
// ) {
//   const scoped = allowedWarehouseIds ?? null;
//   const db = await getDb();
//   if (!db) {
//     return {
//       available: false,
//       materialCount: 0,
//       balanceCount: 0,
//       lowStockCount: 0,
//       latestMemos: [],
//       lowStock: [],
//     };
//   }

//   const [
//     materialTotal,
//     warehouseTotal,
//     balanceTotal,
//     memoTotal,
//     lowStockTotal,
//     latestMemos,
//     lowStock,
//     mostUsedMaterials,
//   ] = await Promise.all([
//     db.select({ value: count() }).from(materials),
//     scoped
//       ? db
//           .select({ value: count() })
//           .from(warehouses)
//           .where(inArray(warehouses.id, scoped))
//       : db.select({ value: count() }).from(warehouses),
//     scoped
//       ? db
//           .select({ value: count() })
//           .from(inventoryBalances)
//           .where(inArray(inventoryBalances.warehouseId, scoped))
//       : db.select({ value: count() }).from(inventoryBalances),
//     scoped
//       ? db
//           .select({ value: count() })
//           .from(memos)
//           .where(inArray(memos.warehouseId, scoped))
//       : db.select({ value: count() }).from(memos),
//     db
//       .select({ value: count() })
//       .from(materials)
//       .innerJoin(
//         inventoryBalances,
//         eq(inventoryBalances.materialId, materials.id)
//       )
//       .where(
//         scoped
//           ? and(
//               lt(inventoryBalances.onHandQuantity, materials.minimumStock),
//               inArray(inventoryBalances.warehouseId, scoped)
//             )
//           : lt(inventoryBalances.onHandQuantity, materials.minimumStock)
//       ),
//     db
//       .select({
//         id: memos.id,
//         memoNumber: memos.memoNumber,
//         sourceMemoNumber: memos.sourceMemoNumber,
//         type: memos.type,
//         status: memos.status,
//         memoDate: memos.memoDate,
//         partyName: parties.name,
//       })
//       .from(memos)
//       .leftJoin(parties, eq(memos.partyId, parties.id))
//       .where(scoped ? inArray(memos.warehouseId, scoped) : undefined)
//       .orderBy(desc(memos.memoDate))
//       .limit(6),
//     db
//       .select({
//         id: materials.id,
//         code: materials.code,
//         name: materials.name,
//         unit: materials.unit,
//         balance: inventoryBalances.onHandQuantity,
//         minimumStock: materials.minimumStock,
//       })
//       .from(inventoryBalances)
//       .innerJoin(materials, eq(inventoryBalances.materialId, materials.id))
//       .where(
//         and(
//           eq(materials.isActive, true),
//           lt(inventoryBalances.onHandQuantity, materials.minimumStock),
//           ...(scoped
//             ? [inArray(inventoryBalances.warehouseId, scoped)]
//             : [])
//         )
//       )
//       .limit(8),
//     db
//       .select({
//         id: materials.id,
//         code: materials.code,
//         name: materials.name,
//         unit: materials.unit,
//         usageQuantity: sql<string>`coalesce(sum(${stockMovements.quantityOut}), 0)`,
//         movementCount: count(stockMovements.id),
//       })
//       .from(stockMovements)
//       .innerJoin(materials, eq(stockMovements.materialId, materials.id))
//       .where(
//         and(
//           eq(materials.isActive, true),
//           gt(stockMovements.quantityOut, "0"),
//           ...(scoped ? [inArray(stockMovements.warehouseId, scoped)] : [])
//         )
//       )
//       .groupBy(materials.id, materials.code, materials.name, materials.unit)
//       .orderBy(
//         desc(sql`sum(${stockMovements.quantityOut})`),
//         desc(count(stockMovements.id))
//       )
//       .limit(8)
//       .catch(error => {
//         console.error("تعذر تحميل أكثر المواد استخدامًا في لوحة التحكم:", error);
//         return [];
//       }),
//   ]);

//   return {
//     available: true,
//     materialCount: materialTotal[0]?.value ?? 0,
//     warehouseCount: warehouseTotal[0]?.value ?? 0,
//     balanceCount: balanceTotal[0]?.value ?? 0,
//     memoCount: memoTotal[0]?.value ?? 0,
//     lowStockCount: lowStockTotal[0]?.value ?? 0,
//     latestMemos,
//     lowStock,
//     mostUsedMaterials,
//   };
// }

// export async function listMaterials(
//   search = "",
//   limit = 60,
//   warehouseId?: number,
//   allowedWarehouseIds?: number[] | null
// ) {
//   const db = await getDb();
//   if (!db) return [];
//   const columns = {
//     id: materials.id,
//     code: materials.code,
//     name: materials.name,
//     description: materials.description,
//     unit: materials.unit,
//     barcode: materials.barcode,
//     minimumStock: materials.minimumStock,
//     isActive: materials.isActive,
//   };
//   const query = search.trim();
//   const materialRows = query
//     ? await db
//       .select(columns)
//       .from(materials)
//       .where(
//         or(
//           like(materials.code, `%${query}%`),
//           like(materials.name, `%${query}%`),
//           like(materials.barcode, `%${query}%`)
//         )
//       )
//       .limit(limit)
//     : await db.select(columns).from(materials).limit(limit);
//   if (!materialRows.length) return [];

//   const balanceRows = await db
//     .select({
//       materialId: inventoryBalances.materialId,
//       onHandQuantity: inventoryBalances.onHandQuantity,
//     })
//     .from(inventoryBalances)
//     .where(and(
//       inArray(
//         inventoryBalances.materialId,
//         materialRows.map(row => row.id)
//       ),
//       ...(warehouseId
//         ? [eq(inventoryBalances.warehouseId, warehouseId)]
//         : allowedWarehouseIds
//           ? [inArray(inventoryBalances.warehouseId, allowedWarehouseIds)]
//           : [])
//     ));
//   const currentQuantities = new Map<number, number>();
//   for (const balance of balanceRows) {
//     currentQuantities.set(
//       balance.materialId,
//       (currentQuantities.get(balance.materialId) ?? 0) +
//       Number(balance.onHandQuantity ?? 0)
//     );
//   }
//   return materialRows.map(material => ({
//     ...material,
//     currentQuantity: String(currentQuantities.get(material.id) ?? 0),
//   }));
// }

// export async function listMaterialsPage(search = "", page = 1, pageSize = 20) {
//   const db = await getDb();
//   const safePage = Math.max(1, Math.floor(page));
//   const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
//   if (!db) return { items: [], total: 0, page: safePage, pageSize: safePageSize, totalPages: 0 };

//   const columns = {
//     id: materials.id,
//     code: materials.code,
//     name: materials.name,
//     description: materials.description,
//     unit: materials.unit,
//     barcode: materials.barcode,
//     minimumStock: materials.minimumStock,
//     isActive: materials.isActive,
//   };
//   const query = search.trim().toLocaleLowerCase("en-US");
//   const materialRows = await db
//     .select(columns)
//     .from(materials)
//     .orderBy(materials.id);
//   const materialMatchesSearch = (material: (typeof materialRows)[number]) =>
//     [material.code, material.name, material.barcode].some(value =>
//       String(value ?? "")
//         .toLocaleLowerCase("en-US")
//         .includes(query)
//     );
//   const materialGroups = groupMaterialsByCode(materialRows).filter(
//     group => !query || group.rows.some(materialMatchesSearch)
//   );
//   const total = materialGroups.length;
//   const totalPages = Math.ceil(total / safePageSize);
//   const pageGroups = materialGroups.slice(
//     (safePage - 1) * safePageSize,
//     safePage * safePageSize
//   );
//   if (!pageGroups.length)
//     return { items: [], total, page: safePage, pageSize: safePageSize, totalPages };

//   const pageMaterialIds = pageGroups.flatMap(group =>
//     group.rows.map(row => row.id)
//   );
//   const balanceRows = await db
//     .select({
//       materialId: inventoryBalances.materialId,
//       onHandQuantity: inventoryBalances.onHandQuantity,
//     })
//     .from(inventoryBalances)
//     .where(inArray(inventoryBalances.materialId, pageMaterialIds));
//   const currentQuantities = new Map<number, number>();
//   for (const balance of balanceRows) {
//     currentQuantities.set(
//       balance.materialId,
//       (currentQuantities.get(balance.materialId) ?? 0) +
//       Number(balance.onHandQuantity ?? 0)
//     );
//   }

//   return {
//     items: pageGroups.map(group => {
//       const displayMaterial =
//         query && !materialMatchesSearch(group.canonical)
//           ? (group.rows.find(materialMatchesSearch) ?? group.canonical)
//           : group.canonical;
//       return {
//         ...displayMaterial,
//         currentQuantity: String(
//           group.rows.reduce(
//             (totalQuantity, material) =>
//               totalQuantity + (currentQuantities.get(material.id) ?? 0),
//             0
//           )
//         ),
//       };
//     }),
//     total,
//     page: safePage,
//     pageSize: safePageSize,
//     totalPages,
//   };
// }

// export async function createMaterial(
//   input: {
//     code: string;
//     name: string;
//     description?: string;
//     unit: string;
//     barcode?: string;
//     minimumStock: number;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(materials).values({
//       code: input.code.trim(),
//       name: input.name.trim(),
//       description: input.description?.trim() || null,
//       unit: input.unit.trim(),
//       barcode: input.barcode?.trim() || null,
//       minimumStock: String(input.minimumStock),
//       isActive: true,
//     });
//     const id = Number(result[0].insertId);
//     if (!Number.isInteger(id) || id <= 0) {
//       throw new Error(
//         "تعذر إنشاء المادة بمعرّف صحيح. تحقق من أن materials.id هو PRIMARY KEY وAUTO_INCREMENT، ثم أعد المحاولة."
//       );
//     }
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "material_created",
//       entityType: "material",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `إضافة مادة جديدة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateMaterial(
//   id: number,
//   input: {
//     code: string;
//     name: string;
//     description?: string;
//     unit: string;
//     barcode?: string;
//     minimumStock: number;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     await tx
//       .update(materials)
//       .set({
//         code: input.code.trim(),
//         name: input.name.trim(),
//         description: input.description?.trim() || null,
//         unit: input.unit.trim(),
//         barcode: input.barcode?.trim() || null,
//         minimumStock: String(input.minimumStock),
//       })
//       .where(eq(materials.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "material_updated",
//       entityType: "material",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `تعديل بيانات المادة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deactivateMaterial(id: number, actorId: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [material] = await tx
//       .select({ id: materials.id, name: materials.name, code: materials.code })
//       .from(materials)
//       .where(eq(materials.id, id))
//       .limit(1);
//     if (!material) throw new Error("المادة غير موجودة.");
//     await tx
//       .update(materials)
//       .set({ isActive: false })
//       .where(eq(materials.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "material_deactivated",
//       entityType: "material",
//       entityId: id,
//       entityLabel: material.name,
//       details: `تعطيل المادة ذات الرمز ${material.code} دون حذف سجلها أو حركاتها التاريخية.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deleteMaterial(id: number, deletedBy: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [material] = await tx
//       .select({ id: materials.id, name: materials.name, code: materials.code })
//       .from(materials)
//       .where(eq(materials.id, id))
//       .limit(1);
//     if (!material) throw new Error("المادة غير موجودة.");
//     const [memoItem] = await tx
//       .select({ id: memoItems.id })
//       .from(memoItems)
//       .where(eq(memoItems.materialId, id))
//       .limit(1);
//     if (memoItem)
//       throw new Error(
//         `لا يمكن حذف المادة «${material.name}» نهائيًا لأنها ما تزال مستخدمة في مذكرة موجودة. احذف تلك المذكرة أولًا أو أزل المادة منها، أو عطّل المادة بدل حذفها.`
//       );
//     const [movement] = await tx
//       .select({ id: stockMovements.id })
//       .from(stockMovements)
//       .where(eq(stockMovements.materialId, id))
//       .limit(1);
//     if (movement)
//       throw new Error(
//         `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها حركة مخزون تاريخية مسجلة، وتبقى محمية للحفاظ على سلامة السجل. يمكن تعطيلها بدل حذفها.`
//       );
//     // أرصدة صفرية متبقية من مذكرات محذوفة لا تمنع الحذف: تُنظَّف مع المادة.
//     // أي رصيد غير صفري (افتتاحي/حالي/محجوز) يبقى مانعًا.
//     const balances = await tx
//       .select()
//       .from(inventoryBalances)
//       .where(eq(inventoryBalances.materialId, id))
//       .for("update");
//     const nonzero = balances.some(
//       b =>
//         Number(b.openingQuantity ?? 0) !== 0 ||
//         Number(b.onHandQuantity ?? 0) !== 0 ||
//         Number(b.reservedQuantity ?? 0) !== 0
//     );
//     if (nonzero)
//       throw new Error(
//         `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها رصيدًا غير صفري في المخزون. صفّر الرصيد أولًا أو عطّل المادة بدل حذفها.`
//       );
//     if (balances.length > 0)
//       await tx
//         .delete(inventoryBalances)
//         .where(eq(inventoryBalances.materialId, id));
//     await tx.delete(materials).where(eq(materials.id, id));
//     await writeAdminAudit(tx, {
//       actorId: deletedBy,
//       action: "material_deleted",
//       entityType: "material",
//       entityId: id,
//       entityLabel: material.name,
//       details: `حذف نهائي لمادة غير مرتبطة: الرمز ${material.code}، مع تنظيف ${balances.length} رصيد صفري متبقٍ.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function getEntitiesOverview() {
//   const db = await getDb();
//   if (!db) return { warehouses: [], parties: [] };
//   const [warehouseRows, partyRows] = await Promise.all([
//     db
//       .select({
//         id: warehouses.id,
//         code: warehouses.code,
//         name: warehouses.name,
//         kind: warehouses.kind,
//         isActive: warehouses.isActive,
//       })
//       .from(warehouses)
//       .limit(80),
//     db
//       .select({
//         id: parties.id,
//         legacyNumber: parties.legacyNumber,
//         name: parties.name,
//         type: parties.type,
//         phone: parties.phone,
//         isActive: parties.isActive,
//       })
//       .from(parties)
//       .limit(80),
//   ]);
//   return { warehouses: warehouseRows, parties: partyRows };
// }

// export async function listWarehouses(search = "", limit = 200) {
//   const db = await getDb();
//   if (!db) return [];
//   const columns = {
//     id: warehouses.id,
//     code: warehouses.code,
//     name: warehouses.name,
//     kind: warehouses.kind,
//     notes: warehouses.notes,
//     isActive: warehouses.isActive,
//   };
//   const term = search.trim();
//   return term
//     ? db
//       .select(columns)
//       .from(warehouses)
//       .where(
//         or(
//           like(warehouses.code, `%${term}%`),
//           like(warehouses.name, `%${term}%`)
//         )
//       )
//       .limit(limit)
//     : db.select(columns).from(warehouses).limit(limit);
// }

// export async function listParties(search = "", limit = 200) {
//   const db = await getDb();
//   if (!db) return [];
//   const columns = {
//     id: parties.id,
//     legacyNumber: parties.legacyNumber,
//     name: parties.name,
//     type: parties.type,
//     phone: parties.phone,
//     address: parties.address,
//     isActive: parties.isActive,
//   };
//   const term = search.trim();
//   return term
//     ? db
//       .select(columns)
//       .from(parties)
//       .where(
//         or(
//           like(parties.name, `%${term}%`),
//           like(parties.legacyNumber, `%${term}%`),
//           like(parties.phone, `%${term}%`)
//         )
//       )
//       .limit(limit)
//     : db.select(columns).from(parties).limit(limit);
// }

// export async function createWarehouse(
//   input: {
//     code: string;
//     name: string;
//     // kind: "central" | "branch" | "storage";
//     kind: "central" | "branch" | "storage" | null;
//     notes?: string;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(warehouses).values({
//       code: input.code.trim(),
//       name: input.name.trim(),
//       kind: input.kind,
//       notes: input.notes?.trim() || null,
//       isActive: true,
//     });
//     const id = Number(result[0].insertId);
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "warehouse_created",
//       entityType: "warehouse",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `إضافة مستودع جديد: الرمز ${input.code.trim()}؛النوع  ${input.kind ?? "غير محدد"}`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateWarehouse(
//   id: number,
//   input: {
//     code: string;
//     name: string;
//     // kind: "central" | "branch" | "storage";
//     kind: "central" | "branch" | "storage" | null;
//     notes?: string;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     await tx
//       .update(warehouses)
//       .set({
//         code: input.code.trim(),
//         name: input.name.trim(),
//         kind: input.kind,
//         notes: input.notes?.trim() || null,
//       })
//       .where(eq(warehouses.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "warehouse_updated",
//       entityType: "warehouse",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `تعديل المستودع: الرمز ${input.code.trim()}؛النوع ${input.kind ?? "غير محدد"}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deactivateWarehouse(id: number, actorId: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [warehouse] = await tx
//       .select({ name: warehouses.name, code: warehouses.code })
//       .from(warehouses)
//       .where(eq(warehouses.id, id))
//       .limit(1);
//     if (!warehouse) throw new Error("المستودع غير موجود.");
//     await tx
//       .update(warehouses)
//       .set({ isActive: false })
//       .where(eq(warehouses.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "warehouse_deactivated",
//       entityType: "warehouse",
//       entityId: id,
//       entityLabel: warehouse.name,
//       details: `تعطيل المستودع ذي الرمز ${warehouse.code} دون حذف سجلاته.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deleteWarehouse(id: number, deletedBy: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [warehouse] = await tx
//       .select({
//         id: warehouses.id,
//         code: warehouses.code,
//         name: warehouses.name,
//       })
//       .from(warehouses)
//       .where(eq(warehouses.id, id))
//       .limit(1);
//     if (!warehouse) throw new Error("المستودع غير موجود.");
//     const [memo] = await tx
//       .select({ id: memos.id })
//       .from(memos)
//       .where(eq(memos.warehouseId, id))
//       .limit(1);
//     const [balance] = await tx
//       .select({ id: inventoryBalances.id })
//       .from(inventoryBalances)
//       .where(eq(inventoryBalances.warehouseId, id))
//       .limit(1);
//     const [movement] = await tx
//       .select({ id: stockMovements.id })
//       .from(stockMovements)
//       .where(eq(stockMovements.warehouseId, id))
//       .limit(1);
//     if (memo || balance || movement)
//       throw new Error(
//         "لا يمكن حذف هذا المستودع نهائيًا لأنه مرتبط بمذكرة أو رصيد أو حركة مخزون تاريخية."
//       );
//     await tx.delete(warehouses).where(eq(warehouses.id, id));
//     await writeAdminAudit(tx, {
//       actorId: deletedBy,
//       action: "warehouse_deleted",
//       entityType: "warehouse",
//       entityId: id,
//       entityLabel: warehouse.name,
//       details: `حذف نهائي لمستودع غير مرتبط: الرمز ${warehouse.code}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function createParty(
//   input: {
//     legacyNumber?: string;
//     name: string;
//     type: "supplier" | "recipient" | "both" | "internal";
//     phone?: string;
//     address?: string;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(parties).values({
//       legacyNumber: input.legacyNumber?.trim() || null,
//       name: input.name.trim(),
//       type: input.type,
//       phone: input.phone?.trim() || null,
//       address: input.address?.trim() || null,
//       isActive: true,
//     });
//     const id = Number(result[0].insertId);
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "party_created",
//       entityType: "party",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `إضافة جهة جديدة من نوع ${input.type}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateParty(
//   id: number,
//   input: {
//     legacyNumber?: string;
//     name: string;
//     type: "supplier" | "recipient" | "both" | "internal";
//     phone?: string;
//     address?: string;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     await tx
//       .update(parties)
//       .set({
//         legacyNumber: input.legacyNumber?.trim() || null,
//         name: input.name.trim(),
//         type: input.type,
//         phone: input.phone?.trim() || null,
//         address: input.address?.trim() || null,
//       })
//       .where(eq(parties.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "party_updated",
//       entityType: "party",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `تعديل جهة من نوع ${input.type}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function listColleges(search = "", limit = 200) {
//   const db = await getDb();
//   if (!db) return [];
//   const term = search.trim();
//   const columns = {
//     id: colleges.id,
//     code: colleges.code,
//     name: colleges.name,
//     notes: colleges.notes,
//     isActive: colleges.isActive,
//   };
//   return term
//     ? db
//       .select(columns)
//       .from(colleges)
//       .where(
//         or(like(colleges.name, `%${term}%`), like(colleges.code, `%${term}%`))
//       )
//       .limit(limit)
//     : db.select(columns).from(colleges).limit(limit);
// }

// export async function createCollege(
//   input: { code?: string; name: string; notes?: string },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(colleges).values({
//       code: input.code?.trim() || null,
//       name: input.name.trim(),
//       notes: input.notes?.trim() || null,
//       isActive: true,
//     });
//     const id = Number(result[0].insertId);
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "college_created",
//       entityType: "college",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `إضافة كلية جديدة: الرمز ${input.code?.trim() || "غير محدد"}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateCollege(
//   id: number,
//   input: { code?: string; name: string; notes?: string },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     await tx
//       .update(colleges)
//       .set({
//         code: input.code?.trim() || null,
//         name: input.name.trim(),
//         notes: input.notes?.trim() || null,
//       })
//       .where(eq(colleges.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "college_updated",
//       entityType: "college",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `تعديل كلية: الرمز ${input.code?.trim() || "غير محدد"}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deactivateCollege(id: number, actorId: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [college] = await tx
//       .select({ name: colleges.name, code: colleges.code })
//       .from(colleges)
//       .where(eq(colleges.id, id))
//       .limit(1);
//     if (!college) throw new Error("الكلية غير موجودة.");
//     await tx
//       .update(colleges)
//       .set({ isActive: false })
//       .where(eq(colleges.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "college_deactivated",
//       entityType: "college",
//       entityId: id,
//       entityLabel: college.name,
//       details: `تعطيل كلية: الرمز ${college.code || "غير محدد"}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deactivateParty(id: number, actorId: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [party] = await tx
//       .select({ name: parties.name })
//       .from(parties)
//       .where(eq(parties.id, id))
//       .limit(1);
//     if (!party) throw new Error("الجهة غير موجودة.");
//     await tx.update(parties).set({ isActive: false }).where(eq(parties.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "party_deactivated",
//       entityType: "party",
//       entityId: id,
//       entityLabel: party.name,
//       details: "تعطيل الجهة دون حذف مذكراتها أو سجلاتها التاريخية.",
//     });
//     return { success: true as const };
//   });
// }

// type MemoClassification = "purchase" | "adjustment" | "transfer" | "return";

// const legacyMemoClassification = (
//   type: "inbound" | "outbound",
//   notes?: string | null
// ): MemoClassification => {
//   const value = notes ?? "";
//   const marker = value.match(/__memo_classification:(purchase|adjustment|transfer|return)__/i);
//   if (marker) return marker[1].toLowerCase() as MemoClassification;
//   if (type === "outbound")
//     return /تركيب|تنسيق|تحويل/.test(value) ? "transfer" : "adjustment";
//   return /إدخال مواد قديمة|إرجاع|مرتجع/.test(value) ? "return" : "purchase";
// };

// export async function listMemos(type: "inbound" | "outbound", limit = 60) {
//   const db = await getDb();
//   if (!db) return [];
//   const rows = await db
//     .select({
//       id: memos.id,
//       memoNumber: memos.memoNumber,
//       sourceMemoNumber: memos.sourceMemoNumber,
//       type: memos.type,
//       notes: memos.notes,
//       status: memos.status,
//       memoDate: memos.memoDate,
//       // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) في قائمة المذكرات.
//       createdAt: memos.createdAt,
//       folderNumber: memos.folderNumber,
//       orderNumber: memos.orderNumber,
//       invoiceNumber: memos.invoiceNumber,
//       referenceNumber: memos.referenceNumber,
//       warehouseId: memos.warehouseId,
//       partyName: parties.name,
//       partyType: parties.type,
//       warehouseName: warehouses.name,
//     })
//     .from(memos)
//     .leftJoin(parties, eq(memos.partyId, parties.id))
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .where(eq(memos.type, type))
//     .orderBy(desc(memos.memoDate))
//     .limit(limit);
//   return rows.map(row => ({
//     ...row,
//     classification: legacyMemoClassification(row.type, row.notes),
//   }));
// }

// export async function createFinancialEntry(input: {
//   entryNumber: string;
//   entryDate: Date;
//   warehouseId: number;
//   invoiceNumber?: string;
//   referenceNumber?: string;
//   amount: number;
//   currency?: string;
//   description?: string;
//   source?: "manual" | "excel" | "legacy";
//   createdBy: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(financialEntries).values({
//       entryNumber: input.entryNumber.trim(),
//       entryDate: input.entryDate,
//       warehouseId: input.warehouseId,
//       invoiceNumber: input.invoiceNumber?.trim() || null,
//       referenceNumber: input.referenceNumber?.trim() || null,
//       amount: String(input.amount),
//       currency: input.currency?.trim() || "SYP",
//       description: input.description?.trim() || null,
//       source: input.source ?? "manual",
//       createdBy: input.createdBy,
//     });
//     const id = Number(result[0].insertId);
//     await writeAdminAudit(tx, {
//       actorId: input.createdBy,
//       action: "financial_entry_created",
//       entityType: "import_batch",
//       entityId: id,
//       entityLabel: input.entryNumber.trim(),
//       details: `إضافة قيد مالي بقيمة ${input.amount} ${input.currency ?? "SYP"}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function listFinancialEntries(warehouseIds?: number[] | null) {
//   const db = await getDb();
//   if (!db) return [];
//   const conditions = warehouseIds?.length
//     ? [inArray(financialEntries.warehouseId, warehouseIds)]
//     : [];
//   return db
//     .select({
//       id: financialEntries.id,
//       entryNumber: financialEntries.entryNumber,
//       entryDate: financialEntries.entryDate,
//       warehouseId: financialEntries.warehouseId,
//       invoiceNumber: financialEntries.invoiceNumber,
//       disbursementNumber: financialEntries.disbursementNumber,
//       receiptMemoNumber: financialEntries.receiptMemoNumber,
//       referenceNumber: financialEntries.referenceNumber,
//       amount: financialEntries.amount,
//       currency: financialEntries.currency,
//       description: financialEntries.description,
//       source: financialEntries.source,
//       warehouseName: warehouses.name,
//     })
//     .from(financialEntries)
//     .innerJoin(warehouses, eq(financialEntries.warehouseId, warehouses.id))
//     .where(conditions.length ? and(...conditions) : undefined)
//     .orderBy(desc(financialEntries.entryDate), desc(financialEntries.id));
// }

// export async function reconcileMemo(
//   memoId: number,
//   matchedBy: number,
//   requiredFinancialNumber?: string
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [memo] = await tx
//       .select({
//         id: memos.id,
//         type: memos.type,
//         notes: memos.notes,
//         status: memos.status,
//         warehouseId: memos.warehouseId,
//         memoNumber: memos.memoNumber,
//         sourceMemoNumber: memos.sourceMemoNumber,
//         invoiceNumber: memos.invoiceNumber,
//         referenceNumber: memos.referenceNumber,
//       })
//       .from(memos)
//       .where(eq(memos.id, memoId))
//       .limit(1);
//     if (!memo) throw new Error("المذكرة غير موجودة.");
//     const financeNumber = memo.referenceNumber?.trim();
//     const classification = legacyMemoClassification(memo.type, memo.notes);
//     if (memo.status === "cancelled" || !financeNumber ||
//         (classification !== "purchase" && classification !== "transfer")) {
//       throw new Error("المطابقة متاحة فقط لمذكرات الاستلام والتركيب التي لديها رقم مالي.");
//     }
//     if (requiredFinancialNumber?.trim() && requiredFinancialNumber.trim() !== financeNumber) {
//       throw new Error("الرقم المالي المدخل لا يطابق الرقم المالي المسجل على المذكرة.");
//     }
//     const [totals] = await tx
//       .select({ total: sql<string>`coalesce(sum(${memoItems.quantity} * coalesce(${memoItems.unitPrice}, 0)), 0)` })
//       .from(memoItems)
//       .where(eq(memoItems.memoId, memoId));
//     const internalWithoutLegacyPrefix = memo.memoNumber.replace(/^legacy[-_]/i, "");
//     const importedMemoKey = internalWithoutLegacyPrefix.match(
//       /^(?:SRC|CST)-(.+)-\d{8}-.+$/i
//     );
//     const dateSuffixedMemoKey = internalWithoutLegacyPrefix.match(/^(.+)-\d{8}$/);
//     const displayMemoNumber =
//       memo.sourceMemoNumber?.trim() ||
//       importedMemoKey?.[1] ||
//       dateSuffixedMemoKey?.[1] ||
//       internalWithoutLegacyPrefix;
//     const candidates = await tx
//       .select()
//       .from(financialEntries)
//       .where(
//         and(
//           eq(financialEntries.warehouseId, memo.warehouseId),
//           eq(financialEntries.referenceNumber, financeNumber)
//         )
//       )
//       .limit(1);
//     const entry = candidates[0];
//     const memoTotal = Number(totals?.total ?? 0);
//     const entryAmount = Number(entry?.amount ?? 0);
//     const receiptMemoMatches =
//       !entry?.receiptMemoNumber ||
//       entry.receiptMemoNumber.trim() === displayMemoNumber.trim();
//     const status = !entry
//       ? "not_found"
//       : receiptMemoMatches && Math.abs(memoTotal - entryAmount) < 0.01
//         ? "matched"
//         : "mismatch";
//     const differenceAmount = entry ? memoTotal - entryAmount : memoTotal;
//     await tx.delete(memoReconciliations).where(eq(memoReconciliations.memoId, memoId));
//     await tx.insert(memoReconciliations).values({
//       memoId,
//       financialEntryId: entry?.id ?? null,
//       status,
//       differenceAmount: String(differenceAmount),
//       matchedBy,
//       matchedAt: new Date(),
//       notes: status === "not_found"
//         ? "لم يتم العثور على قيد مالي مطابق."
//         : !receiptMemoMatches
//           ? `رقم مذكرة الاستلام في المالية (${entry?.receiptMemoNumber}) لا يطابق مذكرة المستودع (${displayMemoNumber}).`
//           : null,
//     });
//     await writeAdminAudit(tx, {
//       actorId: matchedBy,
//       action: "memo_reconciled",
//       entityType: "memo",
//       entityId: memoId,
//       entityLabel: memo.memoNumber,
//       details: `نتيجة المطابقة المالية: ${status}؛ الفرق ${differenceAmount}.`,
//     });
//     return {
//       status,
//       memoTotal,
//       financialTotal: entry ? entryAmount : null,
//       differenceAmount,
//       financialEntry: entry ?? null,
//     };
//   });
// }

// export async function reconcileEligibleFinanceMemos(
//   input: {
//     warehouseIds?: number[] | null;
//     financialNumber?: string;
//     folderNumber?: string;
//     year?: number;
//   },
//   matchedBy: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (Array.isArray(input.warehouseIds) && input.warehouseIds.length === 0) {
//     return { total: 0, matched: 0, mismatch: 0, notFound: 0 };
//   }

//   const conditions = [
//     ne(memos.status, "cancelled"),
//     isNotNull(memos.referenceNumber),
//     sql`trim(${memos.referenceNumber}) <> ''`,
//   ];
//   if (input.financialNumber?.trim())
//     conditions.push(eq(memos.referenceNumber, input.financialNumber.trim()));
//   if (input.folderNumber?.trim())
//     conditions.push(eq(memos.folderNumber, input.folderNumber.trim()));
//   if (input.year) {
//     conditions.push(gte(memos.memoDate, new Date(Date.UTC(input.year, 0, 1))));
//     conditions.push(lt(memos.memoDate, new Date(Date.UTC(input.year + 1, 0, 1))));
//   }
//   if (input.warehouseIds)
//     conditions.push(inArray(memos.warehouseId, input.warehouseIds));

//   const candidates = await db
//     .select({
//       id: memos.id,
//       type: memos.type,
//       notes: memos.notes,
//       referenceNumber: memos.referenceNumber,
//     })
//     .from(memos)
//     .where(and(...conditions))
//     .orderBy(desc(memos.memoDate), desc(memos.id));
//   const eligible = candidates.filter(row => {
//     const classification = legacyMemoClassification(row.type, row.notes);
//     return classification === "purchase" || classification === "transfer";
//   });

//   let matched = 0;
//   let mismatch = 0;
//   let notFound = 0;
//   for (const memo of eligible) {
//     const result = await reconcileMemo(memo.id, matchedBy, memo.referenceNumber ?? undefined);
//     if (result.status === "matched") matched += 1;
//     else if (result.status === "mismatch") mismatch += 1;
//     else if (result.status === "not_found") notFound += 1;
//   }
//   return { total: eligible.length, matched, mismatch, notFound };
// }

// export async function getMemoReconciliation(memoId: number) {
//   const db = await getDb();
//   if (!db) return null;
//   const [row] = await db
//     .select({
//       id: memoReconciliations.id,
//       memoId: memoReconciliations.memoId,
//       financialEntryId: memoReconciliations.financialEntryId,
//       status: memoReconciliations.status,
//       differenceAmount: memoReconciliations.differenceAmount,
//       matchedAt: memoReconciliations.matchedAt,
//       notes: memoReconciliations.notes,
//       entryNumber: financialEntries.entryNumber,
//       financialAmount: financialEntries.amount,
//     })
//     .from(memoReconciliations)
//     .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
//     .where(eq(memoReconciliations.memoId, memoId))
//     .limit(1);
//   return row ?? null;
// }

// export async function getNextMemoSerialNumber(
//   type: "inbound" | "outbound" = "inbound",
//   classification: MemoClassification = "purchase",
//   folderNumber?: string
// ) {
//   const db = await getDb();
//   if (!db) return "1";
//   const normalizedFolder = folderNumber?.trim();
//   if (!normalizedFolder) return "1";
//   // التسلسل داخل المجلد مستقل لكل نوع مذكرة: مذكرات نوع آخر في المجلد
//   // نفسه لا تقدّم الرقم المقترح لهذا النوع.
//   const rows = await db
//     .select({
//       memoNumber: memos.memoNumber,
//       itemCount: count(memoItems.id),
//       type: memos.type,
//       notes: memos.notes,
//     })
//     .from(memos)
//     .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
//     .where(eq(memos.folderNumber, normalizedFolder))
//     .groupBy(memos.id);
//   // قيد قاعدة البيانات على (الاتجاه، المجلد، الرقم): الرقم المقترح يجب أن
//   // يكون حرًا فعليًا في المجلد، لا رقم النوع التالي فقط.
//   return String(
//     nextAvailableMemoSerial(rows, type, classification) ??
//       MEMOS_PER_FOLDER + 1
//   );
// }

// export async function getNextMemoId() {
//   const db = await getDb();
//   if (!db) return "1";
//   const [latestMemo] = await db
//     .select({ id: memos.id })
//     .from(memos)
//     .orderBy(desc(memos.id))
//     .limit(1);
//   return String((latestMemo?.id ?? 0) + 1);
// }

// export async function listJournalLines(input: {
//   type: "inbound" | "outbound";
//   fromDate?: Date;
//   toDate?: Date;
//   limit?: number;
// }) {
//   const db = await getDb();
//   if (!db) return [];
//   const conditions = [eq(memos.type, input.type), eq(memos.status, "approved")];
//   if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
//   if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
//   return db
//     .select({
//       id: memoItems.id,
//       memoId: memos.id,
//       memoNumber: memos.memoNumber,
//       memoDate: memos.memoDate,
//       memoStatus: memos.status,
//       notes: memos.notes,
//       materialCode: materials.code,
//       materialName: materials.name,
//       materialDescription: materials.description,
//       unit: materials.unit,
//       warehouseId: memos.warehouseId,
//       quantity: memoItems.quantity,
//       partyName: parties.name,
//       warehouseName: warehouses.name,
//     })
//     .from(memoItems)
//     .innerJoin(memos, eq(memoItems.memoId, memos.id))
//     .innerJoin(materials, eq(memoItems.materialId, materials.id))
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .leftJoin(parties, eq(memos.partyId, parties.id))
//     .where(and(...conditions))
//     .orderBy(memos.memoDate, memos.id, memoItems.id)
//     .limit(input.limit ?? 10_000);
// }

// export async function createMemo(input: {
//   type: "inbound" | "outbound";
//   classification: MemoClassification;
//   memoNumber: string;
//   warehouseId: number;
//   partyId?: number;
//   folderNumber?: string;
//   orderNumber?: string;
//   orderDate?: Date;
//   invoiceNumber?: string;
//   invoiceDate?: Date;
//   referenceNumber?: string;
//   memoDate: Date;
//   notes?: string;
//   createdBy: number;
//   items: Array<{
//     materialId: number;
//     quantity: number;
//     unitPrice?: number;
//     notes?: string;
//   }>;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (input.items.length === 0)
//     throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
//   return db.transaction(async tx => {
//     const status = "approved" as const;
//     const postedAt = new Date();
//     const memoNumber = input.memoNumber.trim();
//     const folderNumber = input.folderNumber?.trim() || "";
//     if (!folderNumber)
//       throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
//     if (
//       !/^\d+$/.test(memoNumber) ||
//       Number(memoNumber) < 1 ||
//       Number(memoNumber) > MEMOS_PER_FOLDER
//     )
//       throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
//     if (!input.referenceNumber?.trim())
//       throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
//     const sameNumberRows = await tx
//       .select({ id: memos.id, type: memos.type, notes: memos.notes })
//       .from(memos)
//       .where(
//         and(
//           eq(memos.type, input.type),
//           eq(memos.folderNumber, folderNumber),
//           eq(memos.memoNumber, memoNumber)
//         )
//       );
//     // if (sameNumberRows.length > 0)
//     //   throw new Error(
//     //     `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber} لمذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} أخرى. اختر رقمًا آخر أو حدّث النموذج ليقترح الرقم الحر التالي.`
//     //   );

//     const sameClassificationRows = sameNumberRows.filter(row =>
//   classifyMemo({
//     type: row.type,
//     notes: row.notes,
//     classification: undefined,
//   }) === input.classification
// );

// if (sameClassificationRows.length > 0)
//   throw new Error(
//     `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber} لنوع المذكرة نفسه. اختر رقمًا آخر أو حدّث النموذج ليقترح الرقم الحر التالي.`
//   );
//     {
//       const previousRows = await tx
//         .select({
//           memoNumber: memos.memoNumber,
//           itemCount: count(memoItems.id),
//           type: memos.type,
//           notes: memos.notes,
//         })
//         .from(memos)
//         .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
//         .where(eq(memos.folderNumber, folderNumber))
//         .groupBy(memos.id);
//       const newPageCount = memoPageCount(input.items.length);
//       const expectedSerial = nextAvailableMemoSerial(
//         previousRows,
//         input.type,
//         input.classification,
//         newPageCount
//       );
//       if (expectedSerial === null)
//         throw new Error(`لا توجد أرقام صفحات حرة كافية لهذه المذكرة في المجلد ${folderNumber} (الحد الأقصى ${MEMOS_PER_FOLDER} صفحة). اختر مجلدًا آخر.`);
//       if (Number(memoNumber) !== expectedSerial)
//         throw new Error(`الرقم التسلسلي الحر التالي لهذا النوع في المجلد هو ${expectedSerial} (الأرقام قبله محجوزة لمذكرات أخرى في المجلد نفسه). حدّث النموذج ثم حاول مرة أخرى.`);
//       if (!memoSerialRangeFits(expectedSerial, newPageCount))
//         throw new Error(`المذكرة تحتاج إلى ${newPageCount} صفحات، ولا تكفي أرقام المجلد المتبقية. حد المجلد ${MEMOS_PER_FOLDER} صفحة.`);
//     }
//     if (input.partyId) {
//       const [party] = await tx
//         .select({ type: parties.type })
//         .from(parties)
//         .where(eq(parties.id, input.partyId))
//         .limit(1);
//       const allowed =
//         input.classification === "purchase"
//           ? ["supplier", "both"]
//           : input.classification === "transfer"
//             ? ["internal", "both"]
//             : ["recipient", "internal", "both"];
//       if (!party || !allowed.includes(party.type))
//         throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
//     }
//     const financialNumber = input.referenceNumber?.trim() || null;
//     let result;
//     try {
//       result = await tx.insert(memos).values({
//       type: input.type,
//       memoNumber,
//       status,
//       approvedBy: input.createdBy,
//       approvedAt: postedAt,
//       reviewedBy: input.createdBy,
//       reviewedAt: postedAt,
//       warehouseId: input.warehouseId,
//       partyId: input.partyId ?? null,
//       folderNumber: folderNumber || null,
//       orderNumber: input.orderNumber?.trim() || null,
//       orderDate: input.orderDate ?? null,
//       invoiceNumber: input.invoiceNumber?.trim() || null,
//       invoiceDate: input.invoiceDate ?? null,
//       referenceNumber: financialNumber,
//       memoDate: input.memoDate,
//       notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
//         createdBy: input.createdBy,
//       });
//     } catch (error) {
//       const message = error instanceof Error ? error.message : String(error);
//       if (/duplicate|memos_type_folder_number_uq|ER_DUP_ENTRY/i.test(message))
//         throw new Error(
//           `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber}. حدّث النموذج ليقترح الرقم الحر التالي ثم حاول مرة أخرى.`
//         );
//       throw error;
//     }
//     const memoId = Number(result[0].insertId);
//     await tx.insert(memoItems).values(
//       input.items.map(item => ({
//         memoId,
//         materialId: item.materialId,
//         quantity: String(item.quantity),
//         unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
//         notes: item.notes?.trim() || null,
//       }))
//     );
//     const insertedItems = await tx
//       .select()
//       .from(memoItems)
//       .where(eq(memoItems.memoId, memoId));
//     for (const item of insertedItems) {
//       const quantity = Number(item.quantity);
//       const [balance] = await tx
//         .select()
//         .from(inventoryBalances)
//         .where(
//           and(
//             eq(inventoryBalances.materialId, item.materialId),
//             eq(inventoryBalances.warehouseId, input.warehouseId)
//           )
//         )
//         .limit(1)
//         .for("update");
//       if (
//         input.type === "outbound" &&
//         (!balance || Number(balance.onHandQuantity) < quantity)
//       ) {
//         const [material] = await tx
//           .select({ name: materials.name, code: materials.code })
//           .from(materials)
//           .where(eq(materials.id, item.materialId))
//           .limit(1);
//         const available = Number(balance?.onHandQuantity ?? 0);
//         throw new Error(
//           `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
//         );
//       }
//       if (balance) {
//         const updatedQuantity =
//           input.type === "inbound"
//             ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
//             : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
//         await tx
//           .update(inventoryBalances)
//           .set({ onHandQuantity: updatedQuantity })
//           .where(eq(inventoryBalances.id, balance.id));
//       } else {
//         await tx.insert(inventoryBalances).values({
//           materialId: item.materialId,
//           warehouseId: input.warehouseId,
//           partyId: input.partyId ?? null,
//           openingQuantity: "0",
//           onHandQuantity: String(quantity),
//           reservedQuantity: "0",
//         });
//       }
//       await tx.insert(stockMovements).values({
//         materialId: item.materialId,
//         warehouseId: input.warehouseId,
//         partyId: input.partyId ?? null,
//         memoId,
//         memoItemId: item.id,
//         movementType: input.type,
//         quantityIn: String(input.type === "inbound" ? quantity : 0),
//         quantityOut: String(input.type === "outbound" ? quantity : 0),
//         occurredAt: input.memoDate,
//         createdBy: input.createdBy,
//       });
//     }
//     await writeAdminAudit(tx, {
//       actorId: input.createdBy,
//       action: "memo_created",
//       entityType: "memo",
//       entityId: memoId,
//       entityLabel: memoNumber,
//       details: `إنشاء مذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} وترحيل ${input.items.length} مادة إلى المخزون.`,
//     });
//     return { success: true as const, id: memoId, status };
//   });
// }

// export async function getMemoDetails(id: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const [header] = await db
//     .select({
//       id: memos.id,
//       type: memos.type,
//       memoNumber: memos.memoNumber,
//       sourceMemoNumber: memos.sourceMemoNumber,
//       status: memos.status,
//       warehouseId: memos.warehouseId,
//       partyId: memos.partyId,
//       memoDate: memos.memoDate,
//       folderNumber: memos.folderNumber,
//       orderNumber: memos.orderNumber,
//       orderDate: memos.orderDate,
//       invoiceNumber: memos.invoiceNumber,
//       invoiceDate: memos.invoiceDate,
//       referenceNumber: memos.referenceNumber,
//       notes: memos.notes,
//       // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) خادمًا وواجهةً.
//       createdAt: memos.createdAt,
//       partyName: parties.name,
//       partyType: parties.type,
//       warehouseName: warehouses.name,
//     })
//     .from(memos)
//     .leftJoin(parties, eq(memos.partyId, parties.id))
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .where(eq(memos.id, id))
//     .limit(1);
//   if (!header) throw new Error("المذكرة غير موجودة.");
//   const items = await db
//     .select({
//       id: memoItems.id,
//       materialId: memoItems.materialId,
//       code: materials.code,
//       name: materials.name,
//       unit: materials.unit,
//       quantity: memoItems.quantity,
//       unitPrice: memoItems.unitPrice,
//       notes: memoItems.notes,
//     })
//     .from(memoItems)
//     .innerJoin(materials, eq(memoItems.materialId, materials.id))
//     .where(eq(memoItems.memoId, id));
//   return { ...header, items };
// }

// export async function getMemoDetailsByNumber(memoNumber: string) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const rows = await db
//     .select({ id: memos.id })
//     .from(memos)
//     .where(eq(memos.memoNumber, memoNumber.trim()))
//     .limit(2);
//   if (!rows.length) throw new Error("المذكرة غير موجودة.");
//   if (rows.length > 1)
//     throw new Error(
//       "هذا الرقم المتسلسل استُخدم أكثر من مرة بسبب تكرار الدورة من 1 إلى 50. افتح المذكرة المطلوبة من سجل المذكرات."
//     );
//   return getMemoDetails(rows[0].id);
// }

// export async function updateMemo(input: {
//   id: number;
//   classification: MemoClassification;
//   memoNumber: string;
//   warehouseId: number;
//   partyId?: number;
//   folderNumber?: string;
//   orderNumber?: string;
//   orderDate?: Date;
//   invoiceNumber?: string;
//   invoiceDate?: Date;
//   referenceNumber?: string;
//   memoDate: Date;
//   notes?: string;
//   updatedBy: number;
//   items: Array<{
//     materialId: number;
//     quantity: number;
//     unitPrice?: number;
//     notes?: string;
//   }>;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (!input.items.length)
//     throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
//   return db.transaction(async tx => {
//     const [memo] = await tx
//       .select({
//         id: memos.id,
//         type: memos.type,
//         status: memos.status,
//         memoNumber: memos.memoNumber,
//         folderNumber: memos.folderNumber,
//       })
//       .from(memos)
//       .where(eq(memos.id, input.id))
//       .limit(1);
//     if (!memo) throw new Error("المذكرة غير موجودة.");
//     const memoNumber = input.memoNumber.trim();
//     const folderNumber = input.folderNumber?.trim() || "";
//     if (!folderNumber)
//       throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
//     if (
//       !/^\d+$/.test(memoNumber) ||
//       Number(memoNumber) < 1 ||
//       Number(memoNumber) > MEMOS_PER_FOLDER
//     )
//       throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
//     if (!input.referenceNumber?.trim())
//       throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
//     if (input.partyId) {
//       const [party] = await tx
//         .select({ type: parties.type })
//         .from(parties)
//         .where(eq(parties.id, input.partyId))
//         .limit(1);
//       const allowed =
//         input.classification === "purchase"
//           ? ["supplier", "both"]
//           : input.classification === "transfer"
//             ? ["internal", "both"]
//             : ["recipient", "internal", "both"];
//       if (!party || !allowed.includes(party.type))
//         throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
//     }
//     const otherMemoRows = await tx
//       .select({
//         memoNumber: memos.memoNumber,
//         itemCount: count(memoItems.id),
//         type: memos.type,
//         notes: memos.notes,
//       })
//       .from(memos)
//       .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
//       .where(
//         and(
//           eq(memos.folderNumber, folderNumber),
//           sql`${memos.id} <> ${input.id}`
//         )
//       )
//       .groupBy(memos.id);
//     // تداخل الصفحات يُفحص ضمن اتجاه المذكرة كله في المجلد، لأن قيد قاعدة
//     // البيانات على (الاتجاه، المجلد، الرقم) لا يميّز بين التصنيفات.
//     const otherMemos = otherMemoRows.filter(row => row.type === memo.type);
//     const updatedPageCount = memoPageCount(input.items.length);
//     if (!memoSerialRangeFits(Number(memoNumber), updatedPageCount))
//       throw new Error(`عدد صفحات المذكرة يتجاوز الحد الأقصى للمجلد (${MEMOS_PER_FOLDER}).`);
//     const [currentItemsCount] = await tx
//       .select({ itemCount: count(memoItems.id) })
//       .from(memoItems)
//       .where(eq(memoItems.memoId, input.id))
//       .groupBy(memoItems.memoId);
//     const samePageRange =
//       memo.memoNumber === memoNumber &&
//       (memo.folderNumber ?? "") === folderNumber &&
//       memoPageCount(Number(currentItemsCount?.itemCount ?? 0)) ===
//         updatedPageCount;
//     if (
//       otherMemos.some(row =>
//         memoSerialRangesOverlap(
//           Number(memoNumber),
//           updatedPageCount,
//           Number(row.memoNumber),
//           memoPageCount(Number(row.itemCount))
//         )
//       ) && !samePageRange
//     )
//       throw new Error("تعديل المواد يتداخل مع أرقام صفحات مذكرة أخرى في المجلد.");
//     const financialNumber = input.referenceNumber?.trim() || null;
//     const oldMovements = await tx
//       .select()
//       .from(stockMovements)
//       .where(eq(stockMovements.memoId, input.id))
//       .for("update");
//     for (const movement of oldMovements) {
//       const [balance] = await tx
//         .select()
//         .from(inventoryBalances)
//         .where(
//           and(
//             eq(inventoryBalances.materialId, movement.materialId),
//             eq(inventoryBalances.warehouseId, movement.warehouseId),
//             movement.partyId === null
//               ? sql`${inventoryBalances.partyId} IS NULL`
//               : eq(inventoryBalances.partyId, movement.partyId)
//           )
//         )
//         .limit(1)
//         .for("update");
//       if (balance) {
//         await tx
//           .update(inventoryBalances)
//           .set({
//             onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
//           })
//           .where(eq(inventoryBalances.id, balance.id));
//       }
//     }
//     await tx.delete(stockMovements).where(eq(stockMovements.memoId, input.id));
//     await tx
//       .update(memos)
//       .set({
//         memoNumber: input.memoNumber.trim(),
//         warehouseId: input.warehouseId,
//         partyId: input.partyId ?? null,
//         folderNumber: folderNumber || null,
//         orderNumber: input.orderNumber?.trim() || null,
//         orderDate: input.orderDate ?? null,
//         invoiceNumber: input.invoiceNumber?.trim() || null,
//         invoiceDate: input.invoiceDate ?? null,
//         referenceNumber: financialNumber,
//         memoDate: input.memoDate,
//         notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
//       })
//       .where(eq(memos.id, input.id));
//     await tx.delete(memoItems).where(eq(memoItems.memoId, input.id));
//     await tx.insert(memoItems).values(
//       input.items.map(item => ({
//         memoId: input.id,
//         materialId: item.materialId,
//         quantity: String(item.quantity),
//         unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
//         notes: item.notes?.trim() || null,
//       }))
//     );
//     const updatedItems = await tx
//       .select()
//       .from(memoItems)
//       .where(eq(memoItems.memoId, input.id));
//     for (const item of updatedItems) {
//       const quantity = Number(item.quantity);
//       const [balance] = await tx
//         .select()
//         .from(inventoryBalances)
//         .where(
//           and(
//             eq(inventoryBalances.materialId, item.materialId),
//             eq(inventoryBalances.warehouseId, input.warehouseId)
//           )
//         )
//         .limit(1)
//         .for("update");
//       if (memo.type === "outbound" && (!balance || Number(balance.onHandQuantity) < quantity)) {
//         const [material] = await tx
//           .select({ name: materials.name, code: materials.code })
//           .from(materials)
//           .where(eq(materials.id, item.materialId))
//           .limit(1);
//         const available = Number(balance?.onHandQuantity ?? 0);
//         throw new Error(
//           `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
//         );
//       }
//       if (balance) {
//         const updatedQuantity = memo.type === "inbound"
//           ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
//           : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
//         await tx.update(inventoryBalances).set({ onHandQuantity: updatedQuantity }).where(eq(inventoryBalances.id, balance.id));
//       } else {
//         await tx.insert(inventoryBalances).values({
//           materialId: item.materialId,
//           warehouseId: input.warehouseId,
//           partyId: input.partyId ?? null,
//           openingQuantity: "0",
//           onHandQuantity: String(memo.type === "inbound" ? quantity : -quantity),
//           reservedQuantity: "0",
//         });
//       }
//       await tx.insert(stockMovements).values({
//         materialId: item.materialId,
//         warehouseId: input.warehouseId,
//         partyId: input.partyId ?? null,
//         memoId: input.id,
//         memoItemId: item.id,
//         movementType: memo.type,
//         quantityIn: String(memo.type === "inbound" ? quantity : 0),
//         quantityOut: String(memo.type === "outbound" ? quantity : 0),
//         occurredAt: input.memoDate,
//         createdBy: input.updatedBy,
//       });
//     }
//     await writeAdminAudit(tx, {
//       actorId: input.updatedBy,
//       action: "memo_created",
//       entityType: "memo",
//       entityId: input.id,
//       entityLabel: input.memoNumber.trim(),
//       details: `تعديل المذكرة: تحديث الرأس واستبدال ${input.items.length} مادة.`,
//     });
//     return { success: true as const, id: input.id };
//   });
// }

// export async function cancelMemo(id: number, cancelledBy: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [memo] = await tx
//       .select({
//         id: memos.id,
//         memoNumber: memos.memoNumber,
//         status: memos.status,
//         notes: memos.notes,
//       })
//       .from(memos)
//       .where(eq(memos.id, id))
//       .limit(1);
//     if (!memo) throw new Error("المذكرة غير موجودة.");
//     if (memo.status === "approved")
//       throw new Error(
//         "لا يمكن إلغاء مذكرة معتمدة؛ حفاظًا على سلامة الرصيد والحركة التاريخية."
//       );
//     await tx
//       .update(memos)
//       .set({
//         status: "cancelled",
//         reviewedBy: cancelledBy,
//         reviewedAt: new Date(),
//         notes: `${memo.notes || ""}${memo.notes ? " — " : ""}أُلغيت إداريًا دون حذف السجل.`,
//       })
//       .where(eq(memos.id, id));
//     await writeAdminAudit(tx, {
//       actorId: cancelledBy,
//       action: "memo_cancelled",
//       entityType: "memo",
//       entityId: id,
//       entityLabel: memo.memoNumber,
//       details: "إلغاء إداري للمذكرة من دون حذف سجلها.",
//     });
//     return { success: true as const };
//   });
// }

// export async function listInventoryBalances(options?: {
//   fromDate?: Date;
//   toDate?: Date;
//   search?: string;
//   limit?: number;
//   offset?: number;
//   onlyMoved?: boolean;
// }) {
//   const db = await getDb();
//   if (!db) return [];
//   const limit = options?.limit ?? 10_000;
//   const term = options?.search?.trim();
//   const materialSearch = term
//     ? or(
//       like(materials.code, `%${term}%`),
//       like(materials.name, `%${term}%`),
//       like(materials.barcode, `%${term}%`)
//     )
//     : undefined;
//   const pageMaterials = await db
//     .select({
//       id: materials.id,
//       code: materials.code,
//       name: materials.name,
//       description: materials.description,
//       unit: materials.unit,
//       minimumStock: materials.minimumStock,
//     })
//     .from(materials)
//     .where(materialSearch)
//     .orderBy(materials.code, materials.id)
//     .limit(limit)
//     .offset(options?.offset ?? 0);
//   if (!pageMaterials.length) return [];

//   const materialIds = pageMaterials.map(material => material.id);
//   const movementFilters = [inArray(stockMovements.materialId, materialIds)];
//   if (options?.fromDate)
//     movementFilters.push(gte(stockMovements.occurredAt, options.fromDate));
//   if (options?.toDate)
//     movementFilters.push(lte(stockMovements.occurredAt, options.toDate));
//   const openingMovementFilters = [
//     inArray(stockMovements.materialId, materialIds),
//   ];
//   if (options?.fromDate)
//     openingMovementFilters.push(
//       lt(stockMovements.occurredAt, options.fromDate)
//     );
//   const [balanceRows, movementRows, openingMovementRows] = await Promise.all([
//     db
//       .select({
//         id: inventoryBalances.id,
//         materialId: inventoryBalances.materialId,
//         warehouseId: inventoryBalances.warehouseId,
//         partyId: inventoryBalances.partyId,
//         openingQuantity: inventoryBalances.openingQuantity,
//         onHandQuantity: inventoryBalances.onHandQuantity,
//         warehouseName: warehouses.name,
//         partyName: parties.name,
//       })
//       .from(inventoryBalances)
//       .leftJoin(warehouses, eq(inventoryBalances.warehouseId, warehouses.id))
//       .leftJoin(parties, eq(inventoryBalances.partyId, parties.id))
//       .where(inArray(inventoryBalances.materialId, materialIds)),
//     db
//       .select({
//         materialId: stockMovements.materialId,
//         movementType: stockMovements.movementType,
//         quantityIn: stockMovements.quantityIn,
//         quantityOut: stockMovements.quantityOut,
//         notes: memos.notes,
//       })
//       .from(stockMovements)
//       .leftJoin(memos, eq(stockMovements.memoId, memos.id))
//       .where(and(...movementFilters)),
//     db
//       .select({
//         materialId: stockMovements.materialId,
//         quantityIn: stockMovements.quantityIn,
//         quantityOut: stockMovements.quantityOut,
//       })
//       .from(stockMovements)
//       .where(and(...openingMovementFilters)),
//   ]);

//   const inventoryRows = pageMaterials.map(material => {
//       const balances = balanceRows.filter(
//         row => row.materialId === material.id
//       );
//       const movements = movementRows.filter(
//         row => row.materialId === material.id
//       );
//       const openingMovements = openingMovementRows.filter(
//         row => row.materialId === material.id
//       );
//       const quantities = movements.reduce(
//         (total, row) => {
//           const quantityIn = Number(row.quantityIn ?? 0);
//           const quantityOut = Number(row.quantityOut ?? 0);
//           const notes = row.notes ?? "";
//           if (
//             row.movementType === "inbound" ||
//             row.movementType === "transfer_in"
//           )
//             total.inbound += quantityIn;
//           if (
//             row.movementType === "outbound" ||
//             row.movementType === "transfer_out"
//           )
//             total.outbound += quantityOut;
//           if (row.movementType === "inbound" && notes.includes("استلام"))
//             total.receipt += quantityIn;
//           if (
//             row.movementType === "inbound" &&
//             (notes.includes("إدخال") || notes.includes("إرجاع"))
//           )
//             total.returned += quantityIn;
//           return total;
//         },
//         { inbound: 0, outbound: 0, receipt: 0, returned: 0 }
//       );
//       const locations = Array.from(
//         new Set(
//           balances
//             .map(row => row.partyName || row.warehouseName)
//             .filter(Boolean)
//         )
//       );
//       const firstBalance = balances[0];
//       const storedOpeningQuantity = balances.reduce(
//         (total, row) => total + Number(row.openingQuantity ?? 0),
//         0
//       );
//       const openingQuantity =
//         storedOpeningQuantity +
//         (options?.fromDate
//           ? openingMovements.reduce(
//             (total, row) =>
//               total +
//               Number(row.quantityIn ?? 0) -
//               Number(row.quantityOut ?? 0),
//             0
//           )
//           : 0);
//       const periodInbound = movements.reduce(
//         (total, row) => total + Number(row.quantityIn ?? 0),
//         0
//       );
//       const periodOutbound = movements.reduce(
//         (total, row) => total + Number(row.quantityOut ?? 0),
//         0
//       );
//       const remainingQuantity =
//         openingQuantity + periodInbound - periodOutbound;
//       return {
//         id: firstBalance?.id ?? -material.id,
//         materialId: material.id,
//         materialIds: [material.id],
//         warehouseId: firstBalance?.warehouseId ?? 0,
//         partyId: firstBalance?.partyId ?? null,
//         code: material.code,
//         name: material.name,
//         description: material.description,
//         unit: material.unit,
//         openingQuantity: String(openingQuantity),
//         onHandQuantity: String(remainingQuantity),
//         minimumStock: material.minimumStock,
//         warehouseName:
//           locations.length <= 1
//             ? (locations[0] ?? "")
//             : "متعدد الجهات / المستودعات",
//         partyName: null,
//         inboundQuantity: String(quantities.inbound),
//         receiptQuantity: String(quantities.receipt),
//         returnQuantity: String(quantities.returned),
//         outboundQuantity: String(quantities.outbound),
//       };
//     // الجرد السنوي يعرض كل مادة لها رصيد تاريخي متبقٍ حتى تاريخ النهاية، حتى لو لم تتحرك خلال السنة.
//   });
//   return mergeInventoryRowsByMaterialCode(inventoryRows).filter(
//     row => Number(row.onHandQuantity) > 0
//   );
// }

// export async function listInventoryBalancePage(options?: {
//   fromDate?: Date;
//   toDate?: Date;
//   search?: string;
//   limit?: number;
//   offset?: number;
// }) {
//   const db = await getDb();
//   if (!db) return { rows: [], hasMore: false, total: 0 };
//   const pageSize = Math.min(Math.max(options?.limit ?? 20, 1), 100);
//   const offset = options?.offset ?? 0;
//   const allRows = await listInventoryBalances({
//     ...options,
//     limit: 20_000,
//     offset: 0,
//   });
//   const total = allRows.length;
//   const rows = allRows.slice(offset, offset + pageSize);
//   return { rows, hasMore: offset + rows.length < total, total };
// }

// export async function getMaterialWarehouseBalance(input: {
//   materialId?: number;
//   warehouseId?: number;
//   allowedWarehouseIds?: number[] | null;
// }) {
//   if (!input.materialId || !input.warehouseId) return null;
//   if (
//     Array.isArray(input.allowedWarehouseIds) &&
//     !input.allowedWarehouseIds.includes(input.warehouseId)
//   ) {
//     return null;
//   }
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const [[material], [warehouse], [balance]] = await Promise.all([
//     db
//       .select({
//         id: materials.id,
//         code: materials.code,
//         name: materials.name,
//         unit: materials.unit,
//       })
//       .from(materials)
//       .where(eq(materials.id, input.materialId))
//       .limit(1),
//     db
//       .select({ id: warehouses.id, name: warehouses.name })
//       .from(warehouses)
//       .where(eq(warehouses.id, input.warehouseId))
//       .limit(1),
//     db
//       .select({
//         quantity: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
//       })
//       .from(inventoryBalances)
//       .where(
//         and(
//           eq(inventoryBalances.materialId, input.materialId),
//           eq(inventoryBalances.warehouseId, input.warehouseId)
//         )
//       ),
//   ]);
//   if (!material || !warehouse) return null;
//   return {
//     materialId: material.id,
//     materialCode: material.code,
//     materialName: material.name,
//     unit: material.unit,
//     warehouseId: warehouse.id,
//     warehouseName: warehouse.name,
//     quantity: String(balance?.quantity ?? "0"),
//   };
// }

// export async function getMaterialWarehouseCostEstimate(input: {
//   materialId: number;
//   warehouseId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const [latestPurchase] = await db
//     .select({
//       unitPrice: memoItems.unitPrice,
//       memoNumber: memos.memoNumber,
//       memoDate: memos.memoDate,
//     })
//     .from(memoItems)
//     .innerJoin(memos, eq(memoItems.memoId, memos.id))
//     .where(
//       and(
//         eq(memoItems.materialId, input.materialId),
//         eq(memos.warehouseId, input.warehouseId),
//         eq(memos.type, "inbound"),
//         eq(memos.status, "approved"),
//         gt(memos.id, 0),
//         sql`${memoItems.unitPrice} IS NOT NULL`,
//         sql`(${memos.notes} IS NULL OR (${memos.notes} NOT LIKE '%إدخال مواد قديمة%' AND ${memos.notes} NOT LIKE '%إرجاع%' AND ${memos.notes} NOT LIKE '%مرتجع%'))`
//       )
//     )
//     .orderBy(desc(memos.memoDate), desc(memos.id), desc(memoItems.id))
//     .limit(1);
//   return latestPurchase ?? null;
// }

// export async function getMaterialCard(input: {
//   materialId: number;
//   materialIds?: number[];
//   warehouseId?: number;
//   warehouseIds?: number[];
//   partyId?: number | null;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const materialIds = Array.from(
//     new Set([input.materialId, ...(input.materialIds ?? [])])
//   );
//   const hasLocationScope = input.warehouseId !== undefined || input.warehouseIds !== undefined;
//   const balanceWarehouseFilters = input.warehouseId !== undefined
//     ? [eq(inventoryBalances.warehouseId, input.warehouseId)]
//     : input.warehouseIds !== undefined
//       ? [inArray(inventoryBalances.warehouseId, input.warehouseIds)]
//       : [];
//   const movementWarehouseFilters = input.warehouseId !== undefined
//     ? [eq(stockMovements.warehouseId, input.warehouseId)]
//     : input.warehouseIds !== undefined
//       ? [inArray(stockMovements.warehouseId, input.warehouseIds)]
//       : [];
//   const balancePartyFilters = input.partyId !== undefined
//     ? [sql`${inventoryBalances.partyId} <=> ${input.partyId}`]
//     : [];
//   const movementPartyFilters = input.partyId !== undefined
//     ? [sql`${stockMovements.partyId} <=> ${input.partyId}`]
//     : [];
//   const balances = await db
//     .select({
//       id: inventoryBalances.id,
//       openingQuantity: inventoryBalances.openingQuantity,
//     })
//     .from(inventoryBalances)
//     .where(and(
//       inArray(inventoryBalances.materialId, materialIds),
//       ...balanceWarehouseFilters,
//       ...balancePartyFilters,
//     ));
//   const [material] = await db
//     .select({
//       code: materials.code,
//       name: materials.name,
//       description: materials.description,
//       unit: materials.unit,
//       minimumStock: materials.minimumStock,
//     })
//     .from(materials)
//     .where(eq(materials.id, input.materialId))
//     .limit(1);
//   if (!material) throw new Error("لم يُعثر على المادة المحددة.");
//   const movementFields = {
//     memoNumber: memos.memoNumber,
//     sourceMemoNumber: memos.sourceMemoNumber,
//     folderNumber: memos.folderNumber,
//     memoDate: memos.memoDate,
//     occurredAt: stockMovements.occurredAt,
//     movementType: stockMovements.movementType,
//     quantityIn: stockMovements.quantityIn,
//     quantityOut: stockMovements.quantityOut,
//     partyName: parties.name,
//     // ملاحظات البطاقة تخص بند المادة في المذكرة، لا ملاحظات رأس المذكرة أو تصنيفها.
//     // للبيانات القديمة التي لا تحمل memoItemId نبحث عن بند المذكرة نفسها.
//     notes: sql<string | null>`COALESCE(
//       NULLIF(${memoItems.notes}, ''),
//       NULLIF((
//         SELECT fallbackItem.notes
//         FROM memoItems AS fallbackItem
//         WHERE fallbackItem.memoId = ${stockMovements.memoId}
//           AND fallbackItem.materialId = ${stockMovements.materialId}
//           AND ${stockMovements.memoItemId} IS NULL
//           AND fallbackItem.notes IS NOT NULL
//           AND TRIM(fallbackItem.notes) <> ''
//         ORDER BY
//           CASE
//             WHEN fallbackItem.quantity = CASE
//               WHEN ${stockMovements.quantityIn} > 0 THEN ${stockMovements.quantityIn}
//               ELSE ${stockMovements.quantityOut}
//             END
//             THEN 0
//             ELSE 1
//           END,
//           fallbackItem.id
//         LIMIT 1
//       ), '')
//     )`,
//   };
//   const movementBase = [
//     inArray(stockMovements.materialId, materialIds),
//     ...movementWarehouseFilters,
//   ];
//   const scopedMovements = await db
//     .select(movementFields)
//     .from(stockMovements)
//     .leftJoin(memos, eq(stockMovements.memoId, memos.id))
//     .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
//     .leftJoin(parties, eq(stockMovements.partyId, parties.id))
//     .where(
//       and(...movementBase, ...movementPartyFilters)
//     )
//     .orderBy(stockMovements.occurredAt, stockMovements.id);
//   // بعض الأرصدة التاريخية لا تحمل الجهة نفسها الموجودة على حركة المذكرة؛ لا نترك بطاقة المادة فارغة عند وجود حركات صحيحة للمادة والمستودع.
//   const movements =
//     scopedMovements.length > 0
//       ? scopedMovements
//       : await db
//         .select(movementFields)
//         .from(stockMovements)
//         .leftJoin(memos, eq(stockMovements.memoId, memos.id))
//         .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
//         .leftJoin(parties, eq(stockMovements.partyId, parties.id))
//         .where(and(...movementBase))
//         .orderBy(stockMovements.occurredAt, stockMovements.id);
//   return {
//     cardNumber: hasLocationScope ? (balances[0]?.id ?? null) : null,
//     openingQuantity: String(
//       balances.reduce(
//         (total, balance) => total + Number(balance.openingQuantity ?? 0),
//         0
//       )
//     ),
//     ...material,
//     movements,
//   };
// }

// export const dbSql = sql;

// export async function deleteMemo(
//   id: number,
//   deletedBy: number,
//   actorRole?: string
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [memo] = await tx
//       .select({
//         id: memos.id,
//         status: memos.status,
//         createdBy: memos.createdBy,
//         memoNumber: memos.memoNumber,
//       })
//       .from(memos)
//       .where(eq(memos.id, id))
//       .limit(1);
//     if (!memo) throw new Error("المذكرة غير موجودة.");
//     // الأدمن يحذف أي مذكرة مهما كانت حالتها (مع عكس حركات المخزون وتسجيل
//     // العملية في سجل الحركات). باقي الأدوار: المسودات فقط.
//     if (memo.status !== "draft" && actorRole !== "admin")
//       throw new Error(
//         "لا يمكن حذف مذكرة مرحّلة أو معتمدة إلا بحساب مدير؛ الحذف لغير المدير متاح للمسودات فقط حفاظًا على سلامة الرصيد والسجل التاريخي."
//       );
//     const movements = await tx
//       .select()
//       .from(stockMovements)
//       .where(eq(stockMovements.memoId, id))
//       .for("update");
//     for (const movement of movements) {
//       const [balance] = await tx
//         .select()
//         .from(inventoryBalances)
//         .where(
//           and(
//             eq(inventoryBalances.materialId, movement.materialId),
//             eq(inventoryBalances.warehouseId, movement.warehouseId),
//             movement.partyId === null
//               ? sql`${inventoryBalances.partyId} IS NULL`
//               : eq(inventoryBalances.partyId, movement.partyId)
//           )
//         )
//         .limit(1)
//         .for("update");
//       if (balance) {
//         await tx
//           .update(inventoryBalances)
//           .set({
//             onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
//           })
//           .where(eq(inventoryBalances.id, balance.id));
//       }
//     }
//     await tx.delete(stockMovements).where(eq(stockMovements.memoId, id));
//     await tx.delete(memoItems).where(eq(memoItems.memoId, id));
//     await tx
//       .delete(memoReconciliations)
//       .where(eq(memoReconciliations.memoId, id));
//     await tx.delete(memos).where(eq(memos.id, id));
//     await tx.insert(adminAuditLogs).values({
//       actorId: deletedBy,
//       action: "memo_deleted",
//       entityType: "memo",
//       entityId: id,
//       entityLabel: memo.memoNumber,
//       details: `حذف مذكرة بحالة ${memo.status} نهائيًا مع عكس ${movements.length} حركة مخزون على الأرصدة${actorRole === "admin" && memo.status !== "draft" ? " (حذف مدير لمذكرة مرحّلة)" : ""}.`,
//     });
//     return { success: true as const, deletedBy };
//   });
// }

// export async function listCoordinationIncoming(warehouseIds?: number[] | null) {
//   const db = await getDb();
//   if (!db) return [];
//   const rows = await db
//     .select({
//       id: memos.id,
//       memoNumber: memos.memoNumber,
//       memoDate: memos.memoDate,
//       status: memos.status,
//       warehouseId: memos.warehouseId,
//       warehouseName: warehouses.name,
//       relatedMemoId: memos.relatedMemoId,
//       notes: memos.notes,
//     })
//     .from(memos)
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .where(
//       and(
//         eq(memos.type, "inbound"),
//         eq(warehouses.name, "مستودع المنسقات"),
//         like(memos.notes, "إدخال تلقائي للمواد القديمة%")
//       )
//     )
//     .orderBy(desc(memos.memoDate), desc(memos.id));
//   if (!rows.length) return [];

//   const sourceIds = rows
//     .map(row => row.relatedMemoId)
//     .filter((id): id is number => id !== null && id > 0);
//   const sources = sourceIds.length
//     ? await db
//       .select({
//         id: memos.id,
//         memoNumber: memos.memoNumber,
//         warehouseId: memos.warehouseId,
//         warehouseName: warehouses.name,
//       })
//       .from(memos)
//       .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//       .where(inArray(memos.id, sourceIds))
//     : [];
//   const sourceById = new Map(sources.map(row => [row.id, row]));

//   return rows
//     .filter(row => {
//       const source = row.relatedMemoId
//         ? sourceById.get(row.relatedMemoId)
//         : undefined;
//       return (
//         source !== undefined &&
//         (warehouseIds == null || warehouseIds.includes(source.warehouseId))
//       );
//     })
//     .map(row => ({
//       ...row,
//       source: row.relatedMemoId
//         ? sourceById.get(row.relatedMemoId) ?? null
//         : null,
//     }));
// }

// export async function listFinanceReconciliationSummary(warehouseIds?: number[] | null) {
//   const db = await getDb();
//   if (!db) return [];
//   if (Array.isArray(warehouseIds) && warehouseIds.length === 0) return [];
//   const conditions = warehouseIds != null
//     ? [inArray(memos.warehouseId, warehouseIds)]
//     : [];
//   const rows = await db
//     .select({
//       reconciliationId: memoReconciliations.id,
//       status: memoReconciliations.status,
//       differenceAmount: memoReconciliations.differenceAmount,
//       matchedAt: memoReconciliations.matchedAt,
//       memoId: memos.id,
//       memoNumber: memos.memoNumber,
//       sourceMemoNumber: memos.sourceMemoNumber,
//       memoDate: memos.memoDate,
//       memoType: memos.type,
//       memoNotes: memos.notes,
//       memoFinancialNumber: memos.referenceNumber,
//       memoStatus: memos.status,
//       invoiceNumber: memos.invoiceNumber,
//       warehouseId: memos.warehouseId,
//       warehouseName: warehouses.name,
//       financialEntryId: financialEntries.id,
//       entryNumber: financialEntries.entryNumber,
//       disbursementNumber: financialEntries.disbursementNumber,
//       receiptMemoNumber: financialEntries.receiptMemoNumber,
//       financialAmount: financialEntries.amount,
//     })
//     .from(memoReconciliations)
//     .innerJoin(memos, eq(memoReconciliations.memoId, memos.id))
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
//     .where(conditions.length ? and(...conditions) : undefined)
//     .orderBy(desc(memoReconciliations.matchedAt), desc(memoReconciliations.id));
//   return rows
//     .filter(row => {
//       if (row.memoStatus === "cancelled" || !row.memoFinancialNumber?.trim()) return false;
//       const classification = legacyMemoClassification(row.memoType, row.memoNotes);
//       return classification === "purchase" || classification === "transfer";
//     })
//     .map(({ memoType, memoNotes, memoFinancialNumber, memoStatus, ...row }) => row);
// }


// import { randomUUID } from "node:crypto";
// import {
//   and,
//   count,
//   desc,
//   eq,
//   gt,
//   gte,
//   inArray,
//   like,
//   lt,
//   lte,
//   or,
//   sql,
// } from "drizzle-orm";
// import { drizzle } from "drizzle-orm/mysql2";
// import {
//   InsertUser,
//   adminAuditLogs,
//   financialEntries,
//   colleges,
//   inventoryBalances,
//   materials,
//   memoItems,
//   memos,
//   memoReconciliations,
//   parties,
//   stockMovements,
//   users,
//   userWarehouses,
//   warehouses,
// } from "../drizzle/schema";
// import {
//   MEMOS_PER_FOLDER,
//   memoPageCount,
//   memoSerialRangeFits,
//   memoSerialRangesOverlap,
//   nextAvailableMemoSerial,
// } from "../shared/memoSerial";
// import { ENV } from "./_core/env";
// import {
//   groupMaterialsByCode,
//   mergeInventoryRowsByMaterialCode,
// } from "./materialIdentity";
// import { hashLocalPassword, isValidUsername, normalizeUsername } from "./localAuth";
// import { assertRoleChangeAllowed } from "./userRoles";
// let _db: ReturnType<typeof drizzle> | null = null;
// export async function getDb() {
//   if (!_db && process.env.DATABASE_URL) {
//     try {
//       _db = drizzle(process.env.DATABASE_URL);
//     } catch (error) {
//       console.warn("[Database] Failed to connect:", error);
//       _db = null;
//     }
//   }
//   return _db;
// }

// export async function upsertUser(user: InsertUser): Promise<void> {
//   if (!user.openId) throw new Error("User openId is required for upsert");
//   const db = await getDb();
//   if (!db) return;

//   const [existing] = await db
//     .select({ id: users.id, name: users.name })
//     .from(users)
//     .where(eq(users.openId, user.openId))
//     .limit(1);
//   const incomingName = typeof user.name === "string" ? user.name.trim() : "";
//   const safeName = incomingName || existing?.name?.trim() || "";
//   if (!safeName) throw new Error("لا يمكن حفظ المستخدم لأن اسمه غير متوفر.");

//   const values: InsertUser = {
//     openId: user.openId,
//     name: safeName,
//     lastSignedIn: new Date(),
//   };
//   const updateSet: Record<string, unknown> = {
//     name: safeName,
//     lastSignedIn: new Date(),
//   };
//   for (const field of ["email", "loginMethod"] as const) {
//     if (user[field] !== undefined) {
//       values[field] = user[field] ?? null;
//       updateSet[field] = user[field] ?? null;
//     }
//   }
//   if (user.role !== undefined) {
//     values.role = user.role;
//     updateSet.role = user.role;
//   } else if (user.openId === ENV.ownerOpenId) {
//     values.role = "admin";
//     updateSet.role = "admin";
//   }

//   await db
//     .insert(users)
//     .values(values)
//     .onDuplicateKeyUpdate({ set: updateSet });
// }

// export async function getUserByOpenId(openId: string) {
//   const db = await getDb();
//   if (!db) return undefined;
//   const result = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       email: users.email,
//       username: users.username,
//       authVersion: users.authVersion,
//       loginMethod: users.loginMethod,
//       role: users.role,
//       createdAt: users.createdAt,
//       updatedAt: users.updatedAt,
//       lastSignedIn: users.lastSignedIn,
//     })
//     .from(users)
//     .where(eq(users.openId, openId))
//     .limit(1);
//   return result[0];
// }

// /** تحديث آخر دخول للمستخدم الموجود فقط؛ لا ينشئ سجلاً جديداً. */
// export async function touchUserLastSignedIn(openId: string) {
//   const db = await getDb();
//   if (!db) return;
//   await db
//     .update(users)
//     .set({ lastSignedIn: new Date() })
//     .where(eq(users.openId, openId));
// }

// export async function getUserById(id: number) {
//   const db = await getDb();
//   if (!db) return undefined;
//   const result = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       email: users.email,
//       username: users.username,
//       authVersion: users.authVersion,
//       loginMethod: users.loginMethod,
//       role: users.role,
//       createdAt: users.createdAt,
//       updatedAt: users.updatedAt,
//       lastSignedIn: users.lastSignedIn,
//     })
//     .from(users)
//     .where(eq(users.id, id))
//     .limit(1);
//   return result[0];
// }

// export async function getUserCredentialByUsername(username: string) {
//   const db = await getDb();
//   if (!db) return undefined;
//   const [result] = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       role: users.role,
//       username: users.username,
//       passwordHash: users.passwordHash,
//       authVersion: users.authVersion,
//     })
//     .from(users)
//     .where(eq(users.username, normalizeUsername(username)))
//     .limit(1);
//   return result;
// }

// export async function getWarehouseById(id: number) {
//   const db = await getDb();
//   if (!db) return undefined;
//   const result = await db
//     .select({
//       id: warehouses.id,
//       code: warehouses.code,
//       name: warehouses.name,
//       isActive: warehouses.isActive,
//     })
//     .from(warehouses)
//     .where(eq(warehouses.id, id))
//     .limit(1);
//   return result[0];
// }

// export async function listUsers() {
//   const db = await getDb();
//   if (!db) return [];
//   const userRows = await db
//     .select({
//       id: users.id,
//       name: users.name,
//       email: users.email,
//       username: users.username,
//       hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
//       loginMethod: users.loginMethod,
//       role: users.role,
//       createdAt: users.createdAt,
//       lastSignedIn: users.lastSignedIn,
//     })
//     .from(users)
//     .orderBy(desc(users.lastSignedIn), desc(users.id));
//   const assignments = await db
//     .select({
//       userId: userWarehouses.userId,
//       warehouseId: warehouses.id,
//       warehouseName: warehouses.name,
//       isActive: warehouses.isActive,
//     })
//     .from(userWarehouses)
//     .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
//     .orderBy(warehouses.name);
//   const byUser = new Map<number, typeof assignments>();
//   for (const assignment of assignments) {
//     const userAssignments = byUser.get(assignment.userId) ?? [];
//     userAssignments.push(assignment);
//     byUser.set(assignment.userId, userAssignments);
//   }
//   return userRows.map(row => {
//     const userAssignments = byUser.get(row.id) ?? [];
//     const lastAssignment = userAssignments[userAssignments.length - 1];
//     return {
//       ...row,
//       warehouseIds: userAssignments.map(assignment => assignment.warehouseId),
//       warehouseNames: userAssignments.map(assignment =>
//         assignment.isActive ? assignment.warehouseName : `${assignment.warehouseName} (غير نشط)`
//       ),
//       warehouseId: lastAssignment?.warehouseId ?? null,
//       warehouseName: userAssignments.map(assignment => assignment.warehouseName).join("، ") || null,
//     };
//   });
// }

// export async function listUserWarehouses(userId: number) {
//   const db = await getDb();
//   if (!db) return [];
//   return db
//     .select({
//       id: warehouses.id,
//       code: warehouses.code,
//       name: warehouses.name,
//       isActive: warehouses.isActive,
//     })
//     .from(userWarehouses)
//     .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
//     .where(and(eq(userWarehouses.userId, userId), eq(warehouses.isActive, true)))
//     .orderBy(warehouses.name);
// }

// export async function createLocalUser(input: {
//   name: string;
//   email?: string;
//   username: string;
//   password: string;
//   role: import("../drizzle/schema").WarehouseRole;
//   warehouseIds: number[];
//   actorId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (!isValidUsername(input.username))
//     throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
//   const username = normalizeUsername(input.username);
//   const warehouseIds = Array.from(new Set(input.warehouseIds));
//   if (input.role !== "admin" && warehouseIds.length === 0)
//     throw new Error("يجب إسناد مستودع واحد على الأقل لهذا الدور.");
//   const assignedWarehouses = warehouseIds.length
//     ? await db
//       .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
//       .from(warehouses)
//       .where(inArray(warehouses.id, warehouseIds))
//     : [];
//   if (
//     assignedWarehouses.length !== warehouseIds.length ||
//     assignedWarehouses.some(warehouse => !warehouse.isActive)
//   ) {
//     throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
//   }
//   const normalizedEmail = input.email?.trim() || null;
//   if (normalizedEmail) {
//     const [existing] = await db
//       .select({ id: users.id })
//       .from(users)
//       .where(eq(users.email, normalizedEmail))
//       .limit(1);
//     if (existing) throw new Error("يوجد مستخدم بهذا البريد الإلكتروني.");
//   }
//   const [existingUsername] = await db
//     .select({ id: users.id })
//     .from(users)
//     .where(eq(users.username, username))
//     .limit(1);
//   if (existingUsername) throw new Error("اسم المستخدم مستخدم مسبقًا.");
//   const passwordHash = await hashLocalPassword(input.password);
//   return db.transaction(async tx => {
//     const result = await tx.insert(users).values({
//       openId: `local-${randomUUID()}`,
//       name: input.name.trim(),
//       email: normalizedEmail,
//       username,
//       passwordHash,
//       loginMethod: "local",
//       role: input.role,
//     });
//     const id = Number(result[0].insertId);
//     if (warehouseIds.length) {
//       await tx.insert(userWarehouses).values(
//         warehouseIds.map(warehouseId => ({
//           userId: id,
//           warehouseId,
//           assignedBy: input.actorId,
//           assignedAt: new Date(),
//         }))
//       );
//     }
//     await writeAdminAudit(tx, {
//       actorId: input.actorId,
//       action: "user_created",
//       entityType: "user",
//       entityId: id,
//       entityLabel: input.name.trim() || username,
//       details: `إضافة حساب محلي ${username} بالدور ${input.role} وإسناد المستودعات: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "جميع المستودعات (مدير)"}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateUserAccess(input: {
//   id: number;
//   username: string;
//   password?: string;
//   role: import("../drizzle/schema").WarehouseRole;
//   warehouseIds: number[];
//   actorId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (!isValidUsername(input.username))
//     throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
//   const username = normalizeUsername(input.username);
//   const warehouseIds = Array.from(new Set(input.warehouseIds));
//   const [target] = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       role: users.role,
//       username: users.username,
//       loginMethod: users.loginMethod,
//       hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
//     })
//     .from(users)
//     .where(eq(users.id, input.id))
//     .limit(1);
//   if (!target) throw new Error("المستخدم غير موجود.");

//   const currentAssignments = await db
//     .select({ warehouseId: userWarehouses.warehouseId })
//     .from(userWarehouses)
//     .where(eq(userWarehouses.userId, input.id));
//   const currentIds = currentAssignments.map(row => row.warehouseId).sort((a, b) => a - b);
//   const nextIds = [...warehouseIds].sort((a, b) => a - b);
//   const assignmentsChanged =
//     currentIds.length !== nextIds.length ||
//     currentIds.some((warehouseId, index) => warehouseId !== nextIds[index]);

//   if (input.actorId === target.id) {
//     if (input.role !== target.role || assignmentsChanged) {
//       throw new Error("لا يمكنك تغيير دورك أو إسناداتك بنفسك؛ اطلب ذلك من مدير آخر.");
//     }
//   } else {
//     assertRoleChangeAllowed({
//       actorId: input.actorId,
//       targetId: target.id,
//       targetOpenId: target.openId,
//       ownerOpenId: ENV.ownerOpenId,
//       role: input.role,
//     });
//   }

//   const assignedWarehouses = warehouseIds.length
//     ? await db
//       .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
//       .from(warehouses)
//       .where(inArray(warehouses.id, warehouseIds))
//     : [];
//   if (
//     (assignmentsChanged && assignedWarehouses.length !== warehouseIds.length) ||
//     (assignmentsChanged && assignedWarehouses.some(warehouse => !warehouse.isActive))
//   ) {
//     throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
//   }
//   if (
//     input.role !== "admin" &&
//     (warehouseIds.length === 0 || !assignedWarehouses.some(warehouse => warehouse.isActive))
//   ) {
//     throw new Error("يجب إسناد مستودع نشط واحد على الأقل لهذا الدور.");
//   }
//   const [usernameOwner] = await db
//     .select({ id: users.id })
//     .from(users)
//     .where(eq(users.username, username))
//     .limit(1);
//   if (usernameOwner && usernameOwner.id !== target.id)
//     throw new Error("اسم المستخدم مستخدم مسبقًا.");

//   const passwordHash = input.password
//     ? await hashLocalPassword(input.password)
//     : undefined;
//   await db.transaction(async tx => {
//     await tx
//       .update(users)
//       .set({
//         username,
//         role: input.role,
//         loginMethod:
//           passwordHash || target.hasLocalPassword ? "local" : target.loginMethod,
//         ...(passwordHash
//           ? {
//             passwordHash,
//             authVersion: sql`${users.authVersion} + 1`,
//           }
//           : {}),
//       })
//       .where(eq(users.id, input.id));

//     if (assignmentsChanged) {
//       await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
//       if (warehouseIds.length) {
//         await tx.insert(userWarehouses).values(
//           warehouseIds.map(warehouseId => ({
//             userId: input.id,
//             warehouseId,
//             assignedBy: input.actorId,
//             assignedAt: new Date(),
//           }))
//         );
//       }
//     }

//     const details = [
//       `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
//       `المستودعات الجديدة: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "لا يوجد (مدير يرى الجميع)"}`,
//       passwordHash ? "تم تعيين/إعادة تعيين كلمة مرور محلية." : "لم تتغير كلمة المرور.",
//     ].join("؛ ");
//     await writeAdminAudit(tx, {
//       actorId: input.actorId,
//       action: "user_role_changed",
//       entityType: "user",
//       entityId: target.id,
//       entityLabel: target.name ?? username,
//       details,
//     });
//   });
//   return { success: true, passwordChanged: Boolean(passwordHash) } as const;
// }

// export async function updateUserRole(input: {
//   id: number;
//   role: import("../drizzle/schema").WarehouseRole;
//   actorId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const [target] = await db
//     .select({
//       id: users.id,
//       openId: users.openId,
//       name: users.name,
//       role: users.role,
//     })
//     .from(users)
//     .where(eq(users.id, input.id))
//     .limit(1);
//   if (!target) throw new Error("المستخدم غير موجود.");
//   assertRoleChangeAllowed({
//     actorId: input.actorId,
//     targetId: target.id,
//     targetOpenId: target.openId,
//     ownerOpenId: ENV.ownerOpenId,
//     role: input.role,
//   });
//   await db.transaction(async tx => {
//     await tx
//       .update(users)
//       .set({ role: input.role })
//       .where(eq(users.id, input.id));
//     await tx.insert(adminAuditLogs).values({
//       actorId: input.actorId,
//       action: "user_role_changed",
//       entityType: "user",
//       entityId: target.id,
//       entityLabel: target.name ?? `#${target.id}`,
//       details: `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
//     });
//   });
//   return { success: true } as const;
// }

// export async function updateUserWarehouse(input: {
//   id: number;
//   warehouseId: number;
//   actorId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const warehouse = await getWarehouseById(input.warehouseId);
//   if (!warehouse || !warehouse.isActive) {
//     throw new Error("المستودع المحدد غير موجود أو غير نشط.");
//   }
//   const [target] = await db
//     .select({ id: users.id, openId: users.openId, name: users.name })
//     .from(users)
//     .where(eq(users.id, input.id))
//     .limit(1);
//   if (!target) throw new Error("المستخدم غير موجود.");

//   await db.transaction(async tx => {
//     await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
//     await tx.insert(userWarehouses).values({
//       userId: input.id,
//       warehouseId: input.warehouseId,
//       assignedBy: input.actorId,
//       assignedAt: new Date(),
//     });
//     await tx.insert(adminAuditLogs).values({
//       actorId: input.actorId,
//       action: "user_role_changed",
//       entityType: "user",
//       entityId: target.id,
//       entityLabel: target.name ?? `#${target.id}`,
//       details: `تغيير المستودع المسند إلى: ${warehouse.name} (#${warehouse.id}).`,
//     });
//   });
//   return { success: true } as const;
// }

// export async function listAdminAuditLogs(limit = 200) {
//   const db = await getDb();
//   if (!db) return [];
//   return db
//     .select({
//       id: adminAuditLogs.id,
//       action: adminAuditLogs.action,
//       entityType: adminAuditLogs.entityType,
//       entityId: adminAuditLogs.entityId,
//       entityLabel: adminAuditLogs.entityLabel,
//       details: adminAuditLogs.details,
//       createdAt: adminAuditLogs.createdAt,
//       actorId: users.id,
//       actorName: users.name,
//     })
//     .from(adminAuditLogs)
//     .innerJoin(users, eq(adminAuditLogs.actorId, users.id))
//     .orderBy(desc(adminAuditLogs.createdAt), desc(adminAuditLogs.id))
//     .limit(limit);
// }

// type AdminAuditInput = {
//   actorId: number;
//   action: string;
//   entityType: string;
//   entityId: number;
//   entityLabel: string;
//   details: string;
// };
// async function writeAdminAudit(tx: any, input: AdminAuditInput) {
//   await tx.insert(adminAuditLogs).values(input);
// }

// export async function getWarehouseStatistics(
//   input: {
//     fromDate?: Date;
//     toDate?: Date;
//     allowedWarehouseIds?: number[] | null;
//   } = {}
// ) {
//   const allowedWarehouseIds = input.allowedWarehouseIds ?? null;
//   if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
//     return {
//       topRequested: [],
//       topConsumers: [],
//       peakMonths: [],
//       coordinationDamage: [],
//       criticalMaterials: [],
//     };
//   const db = await getDb();
//   if (!db)
//     return {
//       topRequested: [],
//       topConsumers: [],
//       peakMonths: [],
//       coordinationDamage: [],
//       criticalMaterials: [],
//     };
//   const dateConditions = [
//     ...(input.fromDate ? [gte(memos.memoDate, input.fromDate)] : []),
//     ...(input.toDate ? [lte(memos.memoDate, input.toDate)] : []),
//     ...(allowedWarehouseIds
//       ? [inArray(memos.warehouseId, allowedWarehouseIds)]
//       : []),
//   ];
//   const [outboundRows, inboundRows, balanceRows, movementRows] =
//     await Promise.all([
//       db
//         .select({
//           memoId: memos.id,
//           memoDate: memos.memoDate,
//           partyId: memos.partyId,
//           partyName: parties.name,
//           materialId: materials.id,
//           code: materials.code,
//           name: materials.name,
//           unit: materials.unit,
//           quantity: memoItems.quantity,
//           notes: memos.notes,
//         })
//         .from(memoItems)
//         .innerJoin(memos, eq(memoItems.memoId, memos.id))
//         .innerJoin(materials, eq(memoItems.materialId, materials.id))
//         .leftJoin(parties, eq(memos.partyId, parties.id))
//         .where(
//           and(
//             eq(memos.type, "outbound"),
//             eq(memos.status, "approved"),
//             ...dateConditions
//           )
//         )
//         .limit(50_000),
//       db
//         .select({
//           memoId: memos.id,
//           memoDate: memos.memoDate,
//           materialId: materials.id,
//           quantity: memoItems.quantity,
//         })
//         .from(memoItems)
//         .innerJoin(memos, eq(memoItems.memoId, memos.id))
//         .innerJoin(materials, eq(memoItems.materialId, materials.id))
//         .where(
//           and(
//             eq(memos.type, "inbound"),
//             eq(memos.status, "approved"),
//             ...dateConditions
//           )
//         )
//         .limit(100_000),
//       db
//         .select({
//           materialId: materials.id,
//           code: materials.code,
//           name: materials.name,
//           unit: materials.unit,
//           minimumStock: materials.minimumStock,
//           balance: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
//         })
//         .from(materials)
//         .leftJoin(
//           inventoryBalances,
//           allowedWarehouseIds
//             ? and(
//                 eq(inventoryBalances.materialId, materials.id),
//                 inArray(inventoryBalances.warehouseId, allowedWarehouseIds)
//               )
//             : eq(inventoryBalances.materialId, materials.id)
//         )
//         .where(eq(materials.isActive, true))
//         .groupBy(
//           materials.id,
//           materials.code,
//           materials.name,
//           materials.unit,
//           materials.minimumStock
//         ),
//       db
//         .select({ materialId: stockMovements.materialId })
//         .from(stockMovements)
//         .where(
//           allowedWarehouseIds
//             ? inArray(stockMovements.warehouseId, allowedWarehouseIds)
//             : undefined
//         )
//         .limit(100_000),
//     ]);
//   const isCoordinationOrDamage = (notes: string | null) =>
//     /تركيب|تنسيق|تلف|عطل|إتلاف/.test(notes ?? "");
//   const deliveryRows = outboundRows.filter(
//     row => !isCoordinationOrDamage(row.notes)
//   );
//   const aggregateMaterial = (rows: typeof outboundRows) => {
//     const map = new Map<
//       number,
//       {
//         materialId: number;
//         code: string;
//         name: string;
//         unit: string;
//         quantity: number;
//         memoCount: number;
//       }
//     >();
//     for (const row of rows) {
//       const current = map.get(row.materialId) ?? {
//         materialId: row.materialId,
//         code: row.code,
//         name: row.name,
//         unit: row.unit,
//         quantity: 0,
//         memoCount: 0,
//       };
//       current.quantity += Number(row.quantity ?? 0);
//       current.memoCount += 1;
//       map.set(row.materialId, current);
//     }
//     return Array.from(map.values()).sort(
//       (a, b) => b.quantity - a.quantity || b.memoCount - a.memoCount
//     );
//   };
//   const consumerMap = new Map<
//     number,
//     {
//       partyId: number | null;
//       name: string | null;
//       quantity: number;
//       memoIds: Set<number>;
//     }
//   >();
//   for (const row of deliveryRows) {
//     const key = row.partyId ?? 0;
//     const current = consumerMap.get(key) ?? {
//       partyId: row.partyId,
//       name: row.partyName,
//       quantity: 0,
//       memoIds: new Set<number>(),
//     };
//     current.quantity += Number(row.quantity ?? 0);
//     current.memoIds.add(row.memoId);
//     consumerMap.set(key, current);
//   }
//   const monthMap = new Map<
//     string,
//     { month: string; inbound: number; outbound: number; total: number }
//   >();
//   const addMonth = (
//     date: Date | string,
//     kind: "inbound" | "outbound",
//     quantity: number
//   ) => {
//     const d = new Date(date);
//     const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
//     const current = monthMap.get(month) ?? {
//       month,
//       inbound: 0,
//       outbound: 0,
//       total: 0,
//     };
//     current[kind] += quantity;
//     current.total += quantity;
//     monthMap.set(month, current);
//   };
//   for (const row of inboundRows)
//     addMonth(row.memoDate, "inbound", Number(row.quantity ?? 0));
//   for (const row of deliveryRows)
//     addMonth(row.memoDate, "outbound", Number(row.quantity ?? 0));
//   const movementMaterialIds = new Set(movementRows.map(row => row.materialId));
//   const periodMaterialIds = new Set([
//     ...outboundRows.map(row => row.materialId),
//     ...inboundRows.map(row => row.materialId),
//   ]);
//   const criticalMaterials = balanceRows
//     .map(row => ({
//       materialId: row.materialId,
//       code: row.code,
//       name: row.name,
//       balance: Number(row.balance ?? 0),
//       minimumStock: Number(row.minimumStock ?? 0),
//       isCritical: Number(row.balance ?? 0) <= Number(row.minimumStock ?? 0),
//       isStagnant: !movementMaterialIds.has(row.materialId),
//     }))
//     .filter(
//       row =>
//         ((!input.fromDate && !input.toDate) ||
//           periodMaterialIds.has(row.materialId)) &&
//         (row.isCritical || row.isStagnant) &&
//         row.balance > 0
//     )
//     .sort(
//       (a, b) =>
//         Number(b.isCritical) - Number(a.isCritical) || a.balance - b.balance
//     )
//     .slice(0, 20);
//   return {
//     topRequested: aggregateMaterial(deliveryRows).slice(0, 5),
//     topConsumers: Array.from(consumerMap.values())
//       .map(row => ({
//         partyId: row.partyId,
//         name: row.name,
//         quantity: row.quantity,
//         memoCount: row.memoIds.size,
//       }))
//       .sort((a, b) => b.quantity - a.quantity),
//     peakMonths: Array.from(monthMap.values())
//       .sort((a, b) => b.total - a.total)
//       .slice(0, 12),
//     coordinationDamage: aggregateMaterial(
//       outboundRows.filter(row => isCoordinationOrDamage(row.notes))
//     ).slice(0, 10),
//     criticalMaterials,
//   };
// }

// export async function getDeliveredQuantityStatistics(
//   input: {
//     partyId?: number;
//     materialId?: number;
//     fromDate?: Date;
//     toDate?: Date;
//     allowedWarehouseIds?: number[] | null;
//   } = {}
// ) {
//   if (input.allowedWarehouseIds && input.allowedWarehouseIds.length === 0)
//     return { quantity: 0, memoCount: 0, itemCount: 0 };
//   const db = await getDb();
//   if (!db) return { quantity: 0, memoCount: 0, itemCount: 0 };
//   const conditions = [eq(memos.type, "outbound"), eq(memos.status, "approved")];
//   if (input.partyId) conditions.push(eq(memos.partyId, input.partyId));
//   if (input.materialId)
//     conditions.push(eq(memoItems.materialId, input.materialId));
//   if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
//   if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
//   if (input.allowedWarehouseIds)
//     conditions.push(inArray(memos.warehouseId, input.allowedWarehouseIds));
//   const rows = await db
//     .select({ memoId: memos.id, quantity: memoItems.quantity })
//     .from(memoItems)
//     .innerJoin(memos, eq(memoItems.memoId, memos.id))
//     .where(and(...conditions))
//     .limit(50_000);
//   return {
//     quantity: rows.reduce((total, row) => total + Number(row.quantity ?? 0), 0),
//     memoCount: new Set(rows.map(row => row.memoId)).size,
//     itemCount: rows.length,
//   };
// }
// export async function getWarehouseDashboard(
//   allowedWarehouseIds?: number[] | null
// ) {
//   const scoped = allowedWarehouseIds ?? null;
//   const db = await getDb();
//   if (!db) {
//     return {
//       available: false,
//       materialCount: 0,
//       balanceCount: 0,
//       lowStockCount: 0,
//       latestMemos: [],
//       lowStock: [],
//     };
//   }

//   const [
//     materialTotal,
//     warehouseTotal,
//     balanceTotal,
//     memoTotal,
//     lowStockTotal,
//     latestMemos,
//     lowStock,
//     mostUsedMaterials,
//   ] = await Promise.all([
//     db.select({ value: count() }).from(materials),
//     scoped
//       ? db
//           .select({ value: count() })
//           .from(warehouses)
//           .where(inArray(warehouses.id, scoped))
//       : db.select({ value: count() }).from(warehouses),
//     scoped
//       ? db
//           .select({ value: count() })
//           .from(inventoryBalances)
//           .where(inArray(inventoryBalances.warehouseId, scoped))
//       : db.select({ value: count() }).from(inventoryBalances),
//     scoped
//       ? db
//           .select({ value: count() })
//           .from(memos)
//           .where(inArray(memos.warehouseId, scoped))
//       : db.select({ value: count() }).from(memos),
//     db
//       .select({ value: count() })
//       .from(materials)
//       .innerJoin(
//         inventoryBalances,
//         eq(inventoryBalances.materialId, materials.id)
//       )
//       .where(
//         scoped
//           ? and(
//               lt(inventoryBalances.onHandQuantity, materials.minimumStock),
//               inArray(inventoryBalances.warehouseId, scoped)
//             )
//           : lt(inventoryBalances.onHandQuantity, materials.minimumStock)
//       ),
//     db
//       .select({
//         id: memos.id,
//         memoNumber: memos.memoNumber,
//         sourceMemoNumber: memos.sourceMemoNumber,
//         type: memos.type,
//         status: memos.status,
//         memoDate: memos.memoDate,
//         partyName: parties.name,
//       })
//       .from(memos)
//       .leftJoin(parties, eq(memos.partyId, parties.id))
//       .where(scoped ? inArray(memos.warehouseId, scoped) : undefined)
//       .orderBy(desc(memos.memoDate))
//       .limit(6),
//     db
//       .select({
//         id: materials.id,
//         code: materials.code,
//         name: materials.name,
//         unit: materials.unit,
//         balance: inventoryBalances.onHandQuantity,
//         minimumStock: materials.minimumStock,
//       })
//       .from(inventoryBalances)
//       .innerJoin(materials, eq(inventoryBalances.materialId, materials.id))
//       .where(
//         and(
//           eq(materials.isActive, true),
//           lt(inventoryBalances.onHandQuantity, materials.minimumStock),
//           ...(scoped
//             ? [inArray(inventoryBalances.warehouseId, scoped)]
//             : [])
//         )
//       )
//       .limit(8),
//     db
//       .select({
//         id: materials.id,
//         code: materials.code,
//         name: materials.name,
//         unit: materials.unit,
//         usageQuantity: sql<string>`coalesce(sum(${stockMovements.quantityOut}), 0)`,
//         movementCount: count(stockMovements.id),
//       })
//       .from(stockMovements)
//       .innerJoin(materials, eq(stockMovements.materialId, materials.id))
//       .where(
//         and(
//           eq(materials.isActive, true),
//           gt(stockMovements.quantityOut, "0"),
//           ...(scoped ? [inArray(stockMovements.warehouseId, scoped)] : [])
//         )
//       )
//       .groupBy(materials.id, materials.code, materials.name, materials.unit)
//       .orderBy(
//         desc(sql`sum(${stockMovements.quantityOut})`),
//         desc(count(stockMovements.id))
//       )
//       .limit(8),
//   ]);

//   return {
//     available: true,
//     materialCount: materialTotal[0]?.value ?? 0,
//     warehouseCount: warehouseTotal[0]?.value ?? 0,
//     balanceCount: balanceTotal[0]?.value ?? 0,
//     memoCount: memoTotal[0]?.value ?? 0,
//     lowStockCount: lowStockTotal[0]?.value ?? 0,
//     latestMemos,
//     lowStock,
//     mostUsedMaterials,
//   };
// }

// export async function listMaterials(
//   search = "",
//   limit = 60,
//   warehouseId?: number,
//   allowedWarehouseIds?: number[] | null
// ) {
//   const db = await getDb();
//   if (!db) return [];
//   const columns = {
//     id: materials.id,
//     code: materials.code,
//     name: materials.name,
//     description: materials.description,
//     unit: materials.unit,
//     barcode: materials.barcode,
//     minimumStock: materials.minimumStock,
//     isActive: materials.isActive,
//   };
//   const query = search.trim();
//   const materialRows = query
//     ? await db
//       .select(columns)
//       .from(materials)
//       .where(
//         or(
//           like(materials.code, `%${query}%`),
//           like(materials.name, `%${query}%`),
//           like(materials.barcode, `%${query}%`)
//         )
//       )
//       .limit(limit)
//     : await db.select(columns).from(materials).limit(limit);
//   if (!materialRows.length) return [];

//   const balanceRows = await db
//     .select({
//       materialId: inventoryBalances.materialId,
//       onHandQuantity: inventoryBalances.onHandQuantity,
//     })
//     .from(inventoryBalances)
//     .where(and(
//       inArray(
//         inventoryBalances.materialId,
//         materialRows.map(row => row.id)
//       ),
//       ...(warehouseId
//         ? [eq(inventoryBalances.warehouseId, warehouseId)]
//         : allowedWarehouseIds
//           ? [inArray(inventoryBalances.warehouseId, allowedWarehouseIds)]
//           : [])
//     ));
//   const currentQuantities = new Map<number, number>();
//   for (const balance of balanceRows) {
//     currentQuantities.set(
//       balance.materialId,
//       (currentQuantities.get(balance.materialId) ?? 0) +
//       Number(balance.onHandQuantity ?? 0)
//     );
//   }
//   return materialRows.map(material => ({
//     ...material,
//     currentQuantity: String(currentQuantities.get(material.id) ?? 0),
//   }));
// }

// export async function listMaterialsPage(search = "", page = 1, pageSize = 20) {
//   const db = await getDb();
//   const safePage = Math.max(1, Math.floor(page));
//   const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
//   if (!db) return { items: [], total: 0, page: safePage, pageSize: safePageSize, totalPages: 0 };

//   const columns = {
//     id: materials.id,
//     code: materials.code,
//     name: materials.name,
//     description: materials.description,
//     unit: materials.unit,
//     barcode: materials.barcode,
//     minimumStock: materials.minimumStock,
//     isActive: materials.isActive,
//   };
//   const query = search.trim().toLocaleLowerCase("en-US");
//   const materialRows = await db
//     .select(columns)
//     .from(materials)
//     .orderBy(materials.id);
//   const materialMatchesSearch = (material: (typeof materialRows)[number]) =>
//     [material.code, material.name, material.barcode].some(value =>
//       String(value ?? "")
//         .toLocaleLowerCase("en-US")
//         .includes(query)
//     );
//   const materialGroups = groupMaterialsByCode(materialRows).filter(
//     group => !query || group.rows.some(materialMatchesSearch)
//   );
//   const total = materialGroups.length;
//   const totalPages = Math.ceil(total / safePageSize);
//   const pageGroups = materialGroups.slice(
//     (safePage - 1) * safePageSize,
//     safePage * safePageSize
//   );
//   if (!pageGroups.length)
//     return { items: [], total, page: safePage, pageSize: safePageSize, totalPages };

//   const pageMaterialIds = pageGroups.flatMap(group =>
//     group.rows.map(row => row.id)
//   );
//   const balanceRows = await db
//     .select({
//       materialId: inventoryBalances.materialId,
//       onHandQuantity: inventoryBalances.onHandQuantity,
//     })
//     .from(inventoryBalances)
//     .where(inArray(inventoryBalances.materialId, pageMaterialIds));
//   const currentQuantities = new Map<number, number>();
//   for (const balance of balanceRows) {
//     currentQuantities.set(
//       balance.materialId,
//       (currentQuantities.get(balance.materialId) ?? 0) +
//       Number(balance.onHandQuantity ?? 0)
//     );
//   }

//   return {
//     items: pageGroups.map(group => {
//       const displayMaterial =
//         query && !materialMatchesSearch(group.canonical)
//           ? (group.rows.find(materialMatchesSearch) ?? group.canonical)
//           : group.canonical;
//       return {
//         ...displayMaterial,
//         currentQuantity: String(
//           group.rows.reduce(
//             (totalQuantity, material) =>
//               totalQuantity + (currentQuantities.get(material.id) ?? 0),
//             0
//           )
//         ),
//       };
//     }),
//     total,
//     page: safePage,
//     pageSize: safePageSize,
//     totalPages,
//   };
// }

// export async function createMaterial(
//   input: {
//     code: string;
//     name: string;
//     description?: string;
//     unit: string;
//     barcode?: string;
//     minimumStock: number;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(materials).values({
//       code: input.code.trim(),
//       name: input.name.trim(),
//       description: input.description?.trim() || null,
//       unit: input.unit.trim(),
//       barcode: input.barcode?.trim() || null,
//       minimumStock: String(input.minimumStock),
//       isActive: true,
//     });
//     const id = Number(result[0].insertId);
//     if (!Number.isInteger(id) || id <= 0) {
//       throw new Error(
//         "تعذر إنشاء المادة بمعرّف صحيح. تحقق من أن materials.id هو PRIMARY KEY وAUTO_INCREMENT، ثم أعد المحاولة."
//       );
//     }
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "material_created",
//       entityType: "material",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `إضافة مادة جديدة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateMaterial(
//   id: number,
//   input: {
//     code: string;
//     name: string;
//     description?: string;
//     unit: string;
//     barcode?: string;
//     minimumStock: number;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     await tx
//       .update(materials)
//       .set({
//         code: input.code.trim(),
//         name: input.name.trim(),
//         description: input.description?.trim() || null,
//         unit: input.unit.trim(),
//         barcode: input.barcode?.trim() || null,
//         minimumStock: String(input.minimumStock),
//       })
//       .where(eq(materials.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "material_updated",
//       entityType: "material",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `تعديل بيانات المادة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deactivateMaterial(id: number, actorId: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [material] = await tx
//       .select({ id: materials.id, name: materials.name, code: materials.code })
//       .from(materials)
//       .where(eq(materials.id, id))
//       .limit(1);
//     if (!material) throw new Error("المادة غير موجودة.");
//     await tx
//       .update(materials)
//       .set({ isActive: false })
//       .where(eq(materials.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "material_deactivated",
//       entityType: "material",
//       entityId: id,
//       entityLabel: material.name,
//       details: `تعطيل المادة ذات الرمز ${material.code} دون حذف سجلها أو حركاتها التاريخية.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deleteMaterial(id: number, deletedBy: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [material] = await tx
//       .select({ id: materials.id, name: materials.name, code: materials.code })
//       .from(materials)
//       .where(eq(materials.id, id))
//       .limit(1);
//     if (!material) throw new Error("المادة غير موجودة.");
//     const [memoItem] = await tx
//       .select({ id: memoItems.id })
//       .from(memoItems)
//       .where(eq(memoItems.materialId, id))
//       .limit(1);
//     if (memoItem)
//       throw new Error(
//         `لا يمكن حذف المادة «${material.name}» نهائيًا لأنها ما تزال مستخدمة في مذكرة موجودة. احذف تلك المذكرة أولًا أو أزل المادة منها، أو عطّل المادة بدل حذفها.`
//       );
//     const [movement] = await tx
//       .select({ id: stockMovements.id })
//       .from(stockMovements)
//       .where(eq(stockMovements.materialId, id))
//       .limit(1);
//     if (movement)
//       throw new Error(
//         `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها حركة مخزون تاريخية مسجلة، وتبقى محمية للحفاظ على سلامة السجل. يمكن تعطيلها بدل حذفها.`
//       );
//     // أرصدة صفرية متبقية من مذكرات محذوفة لا تمنع الحذف: تُنظَّف مع المادة.
//     // أي رصيد غير صفري (افتتاحي/حالي/محجوز) يبقى مانعًا.
//     const balances = await tx
//       .select()
//       .from(inventoryBalances)
//       .where(eq(inventoryBalances.materialId, id))
//       .for("update");
//     const nonzero = balances.some(
//       b =>
//         Number(b.openingQuantity ?? 0) !== 0 ||
//         Number(b.onHandQuantity ?? 0) !== 0 ||
//         Number(b.reservedQuantity ?? 0) !== 0
//     );
//     if (nonzero)
//       throw new Error(
//         `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها رصيدًا غير صفري في المخزون. صفّر الرصيد أولًا أو عطّل المادة بدل حذفها.`
//       );
//     if (balances.length > 0)
//       await tx
//         .delete(inventoryBalances)
//         .where(eq(inventoryBalances.materialId, id));
//     await tx.delete(materials).where(eq(materials.id, id));
//     await writeAdminAudit(tx, {
//       actorId: deletedBy,
//       action: "material_deleted",
//       entityType: "material",
//       entityId: id,
//       entityLabel: material.name,
//       details: `حذف نهائي لمادة غير مرتبطة: الرمز ${material.code}، مع تنظيف ${balances.length} رصيد صفري متبقٍ.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function getEntitiesOverview() {
//   const db = await getDb();
//   if (!db) return { warehouses: [], parties: [] };
//   const [warehouseRows, partyRows] = await Promise.all([
//     db
//       .select({
//         id: warehouses.id,
//         code: warehouses.code,
//         name: warehouses.name,
//         kind: warehouses.kind,
//         isActive: warehouses.isActive,
//       })
//       .from(warehouses)
//       .limit(80),
//     db
//       .select({
//         id: parties.id,
//         legacyNumber: parties.legacyNumber,
//         name: parties.name,
//         type: parties.type,
//         phone: parties.phone,
//         isActive: parties.isActive,
//       })
//       .from(parties)
//       .limit(80),
//   ]);
//   return { warehouses: warehouseRows, parties: partyRows };
// }

// export async function listWarehouses(search = "", limit = 200) {
//   const db = await getDb();
//   if (!db) return [];
//   const columns = {
//     id: warehouses.id,
//     code: warehouses.code,
//     name: warehouses.name,
//     kind: warehouses.kind,
//     notes: warehouses.notes,
//     isActive: warehouses.isActive,
//   };
//   const term = search.trim();
//   return term
//     ? db
//       .select(columns)
//       .from(warehouses)
//       .where(
//         or(
//           like(warehouses.code, `%${term}%`),
//           like(warehouses.name, `%${term}%`)
//         )
//       )
//       .limit(limit)
//     : db.select(columns).from(warehouses).limit(limit);
// }

// export async function listParties(search = "", limit = 200) {
//   const db = await getDb();
//   if (!db) return [];
//   const columns = {
//     id: parties.id,
//     legacyNumber: parties.legacyNumber,
//     name: parties.name,
//     type: parties.type,
//     phone: parties.phone,
//     address: parties.address,
//     isActive: parties.isActive,
//   };
//   const term = search.trim();
//   return term
//     ? db
//       .select(columns)
//       .from(parties)
//       .where(
//         or(
//           like(parties.name, `%${term}%`),
//           like(parties.legacyNumber, `%${term}%`),
//           like(parties.phone, `%${term}%`)
//         )
//       )
//       .limit(limit)
//     : db.select(columns).from(parties).limit(limit);
// }

// export async function createWarehouse(
//   input: {
//     code: string;
//     name: string;
//     // kind: "central" | "branch" | "storage";
//     kind: "central" | "branch" | "storage" | null;
//     notes?: string;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(warehouses).values({
//       code: input.code.trim(),
//       name: input.name.trim(),
//       kind: input.kind,
//       notes: input.notes?.trim() || null,
//       isActive: true,
//     });
//     const id = Number(result[0].insertId);
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "warehouse_created",
//       entityType: "warehouse",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `إضافة مستودع جديد: الرمز ${input.code.trim()}؛النوع  ${input.kind ?? "غير محدد"}`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateWarehouse(
//   id: number,
//   input: {
//     code: string;
//     name: string;
//     // kind: "central" | "branch" | "storage";
//     kind: "central" | "branch" | "storage" | null;
//     notes?: string;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     await tx
//       .update(warehouses)
//       .set({
//         code: input.code.trim(),
//         name: input.name.trim(),
//         kind: input.kind,
//         notes: input.notes?.trim() || null,
//       })
//       .where(eq(warehouses.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "warehouse_updated",
//       entityType: "warehouse",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `تعديل المستودع: الرمز ${input.code.trim()}؛النوع ${input.kind ?? "غير محدد"}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deactivateWarehouse(id: number, actorId: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [warehouse] = await tx
//       .select({ name: warehouses.name, code: warehouses.code })
//       .from(warehouses)
//       .where(eq(warehouses.id, id))
//       .limit(1);
//     if (!warehouse) throw new Error("المستودع غير موجود.");
//     await tx
//       .update(warehouses)
//       .set({ isActive: false })
//       .where(eq(warehouses.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "warehouse_deactivated",
//       entityType: "warehouse",
//       entityId: id,
//       entityLabel: warehouse.name,
//       details: `تعطيل المستودع ذي الرمز ${warehouse.code} دون حذف سجلاته.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deleteWarehouse(id: number, deletedBy: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [warehouse] = await tx
//       .select({
//         id: warehouses.id,
//         code: warehouses.code,
//         name: warehouses.name,
//       })
//       .from(warehouses)
//       .where(eq(warehouses.id, id))
//       .limit(1);
//     if (!warehouse) throw new Error("المستودع غير موجود.");
//     const [memo] = await tx
//       .select({ id: memos.id })
//       .from(memos)
//       .where(eq(memos.warehouseId, id))
//       .limit(1);
//     const [balance] = await tx
//       .select({ id: inventoryBalances.id })
//       .from(inventoryBalances)
//       .where(eq(inventoryBalances.warehouseId, id))
//       .limit(1);
//     const [movement] = await tx
//       .select({ id: stockMovements.id })
//       .from(stockMovements)
//       .where(eq(stockMovements.warehouseId, id))
//       .limit(1);
//     if (memo || balance || movement)
//       throw new Error(
//         "لا يمكن حذف هذا المستودع نهائيًا لأنه مرتبط بمذكرة أو رصيد أو حركة مخزون تاريخية."
//       );
//     await tx.delete(warehouses).where(eq(warehouses.id, id));
//     await writeAdminAudit(tx, {
//       actorId: deletedBy,
//       action: "warehouse_deleted",
//       entityType: "warehouse",
//       entityId: id,
//       entityLabel: warehouse.name,
//       details: `حذف نهائي لمستودع غير مرتبط: الرمز ${warehouse.code}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function createParty(
//   input: {
//     legacyNumber?: string;
//     name: string;
//     type: "supplier" | "recipient" | "both" | "internal";
//     phone?: string;
//     address?: string;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(parties).values({
//       legacyNumber: input.legacyNumber?.trim() || null,
//       name: input.name.trim(),
//       type: input.type,
//       phone: input.phone?.trim() || null,
//       address: input.address?.trim() || null,
//       isActive: true,
//     });
//     const id = Number(result[0].insertId);
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "party_created",
//       entityType: "party",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `إضافة جهة جديدة من نوع ${input.type}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateParty(
//   id: number,
//   input: {
//     legacyNumber?: string;
//     name: string;
//     type: "supplier" | "recipient" | "both" | "internal";
//     phone?: string;
//     address?: string;
//   },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     await tx
//       .update(parties)
//       .set({
//         legacyNumber: input.legacyNumber?.trim() || null,
//         name: input.name.trim(),
//         type: input.type,
//         phone: input.phone?.trim() || null,
//         address: input.address?.trim() || null,
//       })
//       .where(eq(parties.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "party_updated",
//       entityType: "party",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `تعديل جهة من نوع ${input.type}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function listColleges(search = "", limit = 200) {
//   const db = await getDb();
//   if (!db) return [];
//   const term = search.trim();
//   const columns = {
//     id: colleges.id,
//     code: colleges.code,
//     name: colleges.name,
//     notes: colleges.notes,
//     isActive: colleges.isActive,
//   };
//   return term
//     ? db
//       .select(columns)
//       .from(colleges)
//       .where(
//         or(like(colleges.name, `%${term}%`), like(colleges.code, `%${term}%`))
//       )
//       .limit(limit)
//     : db.select(columns).from(colleges).limit(limit);
// }

// export async function createCollege(
//   input: { code?: string; name: string; notes?: string },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(colleges).values({
//       code: input.code?.trim() || null,
//       name: input.name.trim(),
//       notes: input.notes?.trim() || null,
//       isActive: true,
//     });
//     const id = Number(result[0].insertId);
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "college_created",
//       entityType: "college",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `إضافة كلية جديدة: الرمز ${input.code?.trim() || "غير محدد"}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function updateCollege(
//   id: number,
//   input: { code?: string; name: string; notes?: string },
//   actorId: number
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     await tx
//       .update(colleges)
//       .set({
//         code: input.code?.trim() || null,
//         name: input.name.trim(),
//         notes: input.notes?.trim() || null,
//       })
//       .where(eq(colleges.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "college_updated",
//       entityType: "college",
//       entityId: id,
//       entityLabel: input.name.trim(),
//       details: `تعديل كلية: الرمز ${input.code?.trim() || "غير محدد"}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deactivateCollege(id: number, actorId: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [college] = await tx
//       .select({ name: colleges.name, code: colleges.code })
//       .from(colleges)
//       .where(eq(colleges.id, id))
//       .limit(1);
//     if (!college) throw new Error("الكلية غير موجودة.");
//     await tx
//       .update(colleges)
//       .set({ isActive: false })
//       .where(eq(colleges.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "college_deactivated",
//       entityType: "college",
//       entityId: id,
//       entityLabel: college.name,
//       details: `تعطيل كلية: الرمز ${college.code || "غير محدد"}.`,
//     });
//     return { success: true as const };
//   });
// }

// export async function deactivateParty(id: number, actorId: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [party] = await tx
//       .select({ name: parties.name })
//       .from(parties)
//       .where(eq(parties.id, id))
//       .limit(1);
//     if (!party) throw new Error("الجهة غير موجودة.");
//     await tx.update(parties).set({ isActive: false }).where(eq(parties.id, id));
//     await writeAdminAudit(tx, {
//       actorId,
//       action: "party_deactivated",
//       entityType: "party",
//       entityId: id,
//       entityLabel: party.name,
//       details: "تعطيل الجهة دون حذف مذكراتها أو سجلاتها التاريخية.",
//     });
//     return { success: true as const };
//   });
// }

// type MemoClassification = "purchase" | "adjustment" | "transfer" | "return";

// const legacyMemoClassification = (
//   type: "inbound" | "outbound",
//   notes?: string | null
// ): MemoClassification => {
//   const value = notes ?? "";
//   const marker = value.match(/__memo_classification:(purchase|adjustment|transfer|return)__/i);
//   if (marker) return marker[1].toLowerCase() as MemoClassification;
//   if (type === "outbound")
//     return /تركيب|تنسيق|تحويل/.test(value) ? "transfer" : "adjustment";
//   return /إدخال مواد قديمة|إرجاع|مرتجع/.test(value) ? "return" : "purchase";
// };

// export async function listMemos(type: "inbound" | "outbound", limit = 60) {
//   const db = await getDb();
//   if (!db) return [];
//   const rows = await db
//     .select({
//       id: memos.id,
//       memoNumber: memos.memoNumber,
//       sourceMemoNumber: memos.sourceMemoNumber,
//       type: memos.type,
//       notes: memos.notes,
//       status: memos.status,
//       memoDate: memos.memoDate,
//       // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) في قائمة المذكرات.
//       createdAt: memos.createdAt,
//       folderNumber: memos.folderNumber,
//       orderNumber: memos.orderNumber,
//       invoiceNumber: memos.invoiceNumber,
//       referenceNumber: memos.referenceNumber,
//       warehouseId: memos.warehouseId,
//       partyName: parties.name,
//       partyType: parties.type,
//       warehouseName: warehouses.name,
//     })
//     .from(memos)
//     .leftJoin(parties, eq(memos.partyId, parties.id))
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .where(eq(memos.type, type))
//     .orderBy(desc(memos.memoDate))
//     .limit(limit);
//   return rows.map(row => ({
//     ...row,
//     classification: legacyMemoClassification(row.type, row.notes),
//   }));
// }

// export async function createFinancialEntry(input: {
//   entryNumber: string;
//   entryDate: Date;
//   warehouseId: number;
//   invoiceNumber?: string;
//   referenceNumber?: string;
//   amount: number;
//   currency?: string;
//   description?: string;
//   source?: "manual" | "excel" | "legacy";
//   createdBy: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const result = await tx.insert(financialEntries).values({
//       entryNumber: input.entryNumber.trim(),
//       entryDate: input.entryDate,
//       warehouseId: input.warehouseId,
//       invoiceNumber: input.invoiceNumber?.trim() || null,
//       referenceNumber: input.referenceNumber?.trim() || null,
//       amount: String(input.amount),
//       currency: input.currency?.trim() || "SYP",
//       description: input.description?.trim() || null,
//       source: input.source ?? "manual",
//       createdBy: input.createdBy,
//     });
//     const id = Number(result[0].insertId);
//     await writeAdminAudit(tx, {
//       actorId: input.createdBy,
//       action: "financial_entry_created",
//       entityType: "import_batch",
//       entityId: id,
//       entityLabel: input.entryNumber.trim(),
//       details: `إضافة قيد مالي بقيمة ${input.amount} ${input.currency ?? "SYP"}.`,
//     });
//     return { success: true as const, id };
//   });
// }

// export async function listFinancialEntries(warehouseIds?: number[] | null) {
//   const db = await getDb();
//   if (!db) return [];
//   const conditions = warehouseIds?.length
//     ? [inArray(financialEntries.warehouseId, warehouseIds)]
//     : [];
//   return db
//     .select({
//       id: financialEntries.id,
//       entryNumber: financialEntries.entryNumber,
//       entryDate: financialEntries.entryDate,
//       warehouseId: financialEntries.warehouseId,
//       invoiceNumber: financialEntries.invoiceNumber,
//       disbursementNumber: financialEntries.disbursementNumber,
//       receiptMemoNumber: financialEntries.receiptMemoNumber,
//       referenceNumber: financialEntries.referenceNumber,
//       amount: financialEntries.amount,
//       currency: financialEntries.currency,
//       description: financialEntries.description,
//       source: financialEntries.source,
//       warehouseName: warehouses.name,
//     })
//     .from(financialEntries)
//     .innerJoin(warehouses, eq(financialEntries.warehouseId, warehouses.id))
//     .where(conditions.length ? and(...conditions) : undefined)
//     .orderBy(desc(financialEntries.entryDate), desc(financialEntries.id));
// }

// export async function reconcileMemo(memoId: number, matchedBy: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [memo] = await tx
//       .select({
//         id: memos.id,
//         warehouseId: memos.warehouseId,
//         memoNumber: memos.memoNumber,
//         sourceMemoNumber: memos.sourceMemoNumber,
//         invoiceNumber: memos.invoiceNumber,
//         referenceNumber: memos.referenceNumber,
//       })
//       .from(memos)
//       .where(eq(memos.id, memoId))
//       .limit(1);
//     if (!memo) throw new Error("المذكرة غير موجودة.");
//     const [totals] = await tx
//       .select({ total: sql<string>`coalesce(sum(${memoItems.quantity} * coalesce(${memoItems.unitPrice}, 0)), 0)` })
//       .from(memoItems)
//       .where(eq(memoItems.memoId, memoId));
//     const internalWithoutLegacyPrefix = memo.memoNumber.replace(/^legacy[-_]/i, "");
//     const importedMemoKey = internalWithoutLegacyPrefix.match(
//       /^(?:SRC|CST)-(.+)-\d{8}-.+$/i
//     );
//     const dateSuffixedMemoKey = internalWithoutLegacyPrefix.match(/^(.+)-\d{8}$/);
//     const displayMemoNumber =
//       memo.sourceMemoNumber?.trim() ||
//       importedMemoKey?.[1] ||
//       dateSuffixedMemoKey?.[1] ||
//       internalWithoutLegacyPrefix;
//     const keys = [memo.invoiceNumber, memo.referenceNumber, displayMemoNumber, memo.memoNumber]
//       .filter(Boolean)
//       .map(value => String(value));
//     const candidates = await tx
//       .select()
//       .from(financialEntries)
//       .where(
//         and(
//           eq(financialEntries.warehouseId, memo.warehouseId),
//           or(
//             ...keys.flatMap(key => [
//               eq(financialEntries.entryNumber, key),
//               eq(financialEntries.invoiceNumber, key),
//               eq(financialEntries.referenceNumber, key),
//               eq(financialEntries.receiptMemoNumber, key),
//             ])
//           )
//         )
//       )
//       .limit(1);
//     const entry = candidates[0];
//     const memoTotal = Number(totals?.total ?? 0);
//     const entryAmount = Number(entry?.amount ?? 0);
//     const receiptMemoMatches =
//       !entry?.receiptMemoNumber ||
//       entry.receiptMemoNumber.trim() === displayMemoNumber.trim();
//     const status = !entry
//       ? "not_found"
//       : receiptMemoMatches && Math.abs(memoTotal - entryAmount) < 0.01
//         ? "matched"
//         : "mismatch";
//     const differenceAmount = entry ? memoTotal - entryAmount : memoTotal;
//     await tx.delete(memoReconciliations).where(eq(memoReconciliations.memoId, memoId));
//     await tx.insert(memoReconciliations).values({
//       memoId,
//       financialEntryId: entry?.id ?? null,
//       status,
//       differenceAmount: String(differenceAmount),
//       matchedBy,
//       matchedAt: new Date(),
//       notes: status === "not_found"
//         ? "لم يتم العثور على قيد مالي مطابق."
//         : !receiptMemoMatches
//           ? `رقم مذكرة الاستلام في المالية (${entry?.receiptMemoNumber}) لا يطابق مذكرة المستودع (${displayMemoNumber}).`
//           : null,
//     });
//     await writeAdminAudit(tx, {
//       actorId: matchedBy,
//       action: "memo_reconciled",
//       entityType: "memo",
//       entityId: memoId,
//       entityLabel: memo.memoNumber,
//       details: `نتيجة المطابقة المالية: ${status}؛ الفرق ${differenceAmount}.`,
//     });
//     return {
//       status,
//       memoTotal,
//       financialTotal: entry ? entryAmount : null,
//       differenceAmount,
//       financialEntry: entry ?? null,
//     };
//   });
// }

// export async function getMemoReconciliation(memoId: number) {
//   const db = await getDb();
//   if (!db) return null;
//   const [row] = await db
//     .select({
//       id: memoReconciliations.id,
//       memoId: memoReconciliations.memoId,
//       financialEntryId: memoReconciliations.financialEntryId,
//       status: memoReconciliations.status,
//       differenceAmount: memoReconciliations.differenceAmount,
//       matchedAt: memoReconciliations.matchedAt,
//       notes: memoReconciliations.notes,
//       entryNumber: financialEntries.entryNumber,
//       financialAmount: financialEntries.amount,
//     })
//     .from(memoReconciliations)
//     .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
//     .where(eq(memoReconciliations.memoId, memoId))
//     .limit(1);
//   return row ?? null;
// }

// export async function getNextMemoSerialNumber(
//   type: "inbound" | "outbound" = "inbound",
//   classification: MemoClassification = "purchase",
//   folderNumber?: string
// ) {
//   const db = await getDb();
//   if (!db) return "1";
//   const normalizedFolder = folderNumber?.trim();
//   if (!normalizedFolder) return "1";
//   // التسلسل داخل المجلد مستقل لكل نوع مذكرة: مذكرات نوع آخر في المجلد
//   // نفسه لا تقدّم الرقم المقترح لهذا النوع.
//   const rows = await db
//     .select({
//       memoNumber: memos.memoNumber,
//       itemCount: count(memoItems.id),
//       type: memos.type,
//       notes: memos.notes,
//     })
//     .from(memos)
//     .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
//     .where(eq(memos.folderNumber, normalizedFolder))
//     .groupBy(memos.id);
//   // قيد قاعدة البيانات على (الاتجاه، المجلد، الرقم): الرقم المقترح يجب أن
//   // يكون حرًا فعليًا في المجلد، لا رقم النوع التالي فقط.
//   return String(
//     nextAvailableMemoSerial(rows, type, classification) ??
//       MEMOS_PER_FOLDER + 1
//   );
// }

// export async function getNextMemoId() {
//   const db = await getDb();
//   if (!db) return "1";
//   const [latestMemo] = await db
//     .select({ id: memos.id })
//     .from(memos)
//     .orderBy(desc(memos.id))
//     .limit(1);
//   return String((latestMemo?.id ?? 0) + 1);
// }

// export async function listJournalLines(input: {
//   type: "inbound" | "outbound";
//   fromDate?: Date;
//   toDate?: Date;
//   limit?: number;
// }) {
//   const db = await getDb();
//   if (!db) return [];
//   const conditions = [eq(memos.type, input.type), eq(memos.status, "approved")];
//   if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
//   if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
//   return db
//     .select({
//       id: memoItems.id,
//       memoId: memos.id,
//       memoNumber: memos.memoNumber,
//       memoDate: memos.memoDate,
//       memoStatus: memos.status,
//       notes: memos.notes,
//       materialCode: materials.code,
//       materialName: materials.name,
//       materialDescription: materials.description,
//       unit: materials.unit,
//       warehouseId: memos.warehouseId,
//       quantity: memoItems.quantity,
//       partyName: parties.name,
//       warehouseName: warehouses.name,
//     })
//     .from(memoItems)
//     .innerJoin(memos, eq(memoItems.memoId, memos.id))
//     .innerJoin(materials, eq(memoItems.materialId, materials.id))
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .leftJoin(parties, eq(memos.partyId, parties.id))
//     .where(and(...conditions))
//     .orderBy(memos.memoDate, memos.id, memoItems.id)
//     .limit(input.limit ?? 10_000);
// }

// export async function createMemo(input: {
//   type: "inbound" | "outbound";
//   classification: MemoClassification;
//   memoNumber: string;
//   warehouseId: number;
//   partyId?: number;
//   folderNumber?: string;
//   orderNumber?: string;
//   orderDate?: Date;
//   invoiceNumber?: string;
//   invoiceDate?: Date;
//   referenceNumber?: string;
//   memoDate: Date;
//   notes?: string;
//   createdBy: number;
//   items: Array<{
//     materialId: number;
//     quantity: number;
//     unitPrice?: number;
//     notes?: string;
//   }>;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (input.items.length === 0)
//     throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
//   return db.transaction(async tx => {
//     const status = "approved" as const;
//     const postedAt = new Date();
//     const memoNumber = input.memoNumber.trim();
//     const folderNumber = input.folderNumber?.trim() || "";
//     if (!folderNumber)
//       throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
//     if (
//       !/^\d+$/.test(memoNumber) ||
//       Number(memoNumber) < 1 ||
//       Number(memoNumber) > MEMOS_PER_FOLDER
//     )
//       throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
//     if (!input.referenceNumber?.trim())
//       throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
//     const sameNumberRows = await tx
//       .select({ id: memos.id, type: memos.type, notes: memos.notes })
//       .from(memos)
//       .where(
//         and(
//           eq(memos.type, input.type),
//           eq(memos.folderNumber, folderNumber),
//           eq(memos.memoNumber, memoNumber)
//         )
//       );
//     if (sameNumberRows.length > 0)
//       throw new Error(
//         `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber} لمذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} أخرى. اختر رقمًا آخر أو حدّث النموذج ليقترح الرقم الحر التالي.`
//       );
//     {
//       const previousRows = await tx
//         .select({
//           memoNumber: memos.memoNumber,
//           itemCount: count(memoItems.id),
//           type: memos.type,
//           notes: memos.notes,
//         })
//         .from(memos)
//         .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
//         .where(eq(memos.folderNumber, folderNumber))
//         .groupBy(memos.id);
//       const newPageCount = memoPageCount(input.items.length);
//       const expectedSerial = nextAvailableMemoSerial(
//         previousRows,
//         input.type,
//         input.classification,
//         newPageCount
//       );
//       if (expectedSerial === null)
//         throw new Error(`لا توجد أرقام صفحات حرة كافية لهذه المذكرة في المجلد ${folderNumber} (الحد الأقصى ${MEMOS_PER_FOLDER} صفحة). اختر مجلدًا آخر.`);
//       if (Number(memoNumber) !== expectedSerial)
//         throw new Error(`الرقم التسلسلي الحر التالي لهذا النوع في المجلد هو ${expectedSerial} (الأرقام قبله محجوزة لمذكرات أخرى في المجلد نفسه). حدّث النموذج ثم حاول مرة أخرى.`);
//       if (!memoSerialRangeFits(expectedSerial, newPageCount))
//         throw new Error(`المذكرة تحتاج إلى ${newPageCount} صفحات، ولا تكفي أرقام المجلد المتبقية. حد المجلد ${MEMOS_PER_FOLDER} صفحة.`);
//     }
//     if (input.partyId) {
//       const [party] = await tx
//         .select({ type: parties.type })
//         .from(parties)
//         .where(eq(parties.id, input.partyId))
//         .limit(1);
//       const allowed =
//         input.classification === "purchase"
//           ? ["supplier", "both"]
//           : input.classification === "transfer"
//             ? ["internal", "both"]
//             : ["recipient", "internal", "both"];
//       if (!party || !allowed.includes(party.type))
//         throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
//     }
//     const financialNumber = input.referenceNumber?.trim() || null;
//     let result;
//     try {
//       result = await tx.insert(memos).values({
//       type: input.type,
//       memoNumber,
//       status,
//       approvedBy: input.createdBy,
//       approvedAt: postedAt,
//       reviewedBy: input.createdBy,
//       reviewedAt: postedAt,
//       warehouseId: input.warehouseId,
//       partyId: input.partyId ?? null,
//       folderNumber: folderNumber || null,
//       orderNumber: input.orderNumber?.trim() || null,
//       orderDate: input.orderDate ?? null,
//       invoiceNumber: input.invoiceNumber?.trim() || null,
//       invoiceDate: input.invoiceDate ?? null,
//       referenceNumber: financialNumber,
//       memoDate: input.memoDate,
//       notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
//         createdBy: input.createdBy,
//       });
//     } catch (error) {
//       const message = error instanceof Error ? error.message : String(error);
//       if (/duplicate|memos_type_folder_number_uq|ER_DUP_ENTRY/i.test(message))
//         throw new Error(
//           `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber}. حدّث النموذج ليقترح الرقم الحر التالي ثم حاول مرة أخرى.`
//         );
//       throw error;
//     }
//     const memoId = Number(result[0].insertId);
//     await tx.insert(memoItems).values(
//       input.items.map(item => ({
//         memoId,
//         materialId: item.materialId,
//         quantity: String(item.quantity),
//         unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
//         notes: item.notes?.trim() || null,
//       }))
//     );
//     const insertedItems = await tx
//       .select()
//       .from(memoItems)
//       .where(eq(memoItems.memoId, memoId));
//     for (const item of insertedItems) {
//       const quantity = Number(item.quantity);
//       const [balance] = await tx
//         .select()
//         .from(inventoryBalances)
//         .where(
//           and(
//             eq(inventoryBalances.materialId, item.materialId),
//             eq(inventoryBalances.warehouseId, input.warehouseId)
//           )
//         )
//         .limit(1)
//         .for("update");
//       if (
//         input.type === "outbound" &&
//         (!balance || Number(balance.onHandQuantity) < quantity)
//       ) {
//         const [material] = await tx
//           .select({ name: materials.name, code: materials.code })
//           .from(materials)
//           .where(eq(materials.id, item.materialId))
//           .limit(1);
//         const available = Number(balance?.onHandQuantity ?? 0);
//         throw new Error(
//           `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
//         );
//       }
//       if (balance) {
//         const updatedQuantity =
//           input.type === "inbound"
//             ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
//             : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
//         await tx
//           .update(inventoryBalances)
//           .set({ onHandQuantity: updatedQuantity })
//           .where(eq(inventoryBalances.id, balance.id));
//       } else {
//         await tx.insert(inventoryBalances).values({
//           materialId: item.materialId,
//           warehouseId: input.warehouseId,
//           partyId: input.partyId ?? null,
//           openingQuantity: "0",
//           onHandQuantity: String(quantity),
//           reservedQuantity: "0",
//         });
//       }
//       await tx.insert(stockMovements).values({
//         materialId: item.materialId,
//         warehouseId: input.warehouseId,
//         partyId: input.partyId ?? null,
//         memoId,
//         memoItemId: item.id,
//         movementType: input.type,
//         quantityIn: String(input.type === "inbound" ? quantity : 0),
//         quantityOut: String(input.type === "outbound" ? quantity : 0),
//         occurredAt: input.memoDate,
//         createdBy: input.createdBy,
//       });
//     }
//     await writeAdminAudit(tx, {
//       actorId: input.createdBy,
//       action: "memo_created",
//       entityType: "memo",
//       entityId: memoId,
//       entityLabel: memoNumber,
//       details: `إنشاء مذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} وترحيل ${input.items.length} مادة إلى المخزون.`,
//     });
//     return { success: true as const, id: memoId, status };
//   });
// }

// export async function getMemoDetails(id: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const [header] = await db
//     .select({
//       id: memos.id,
//       type: memos.type,
//       memoNumber: memos.memoNumber,
//       sourceMemoNumber: memos.sourceMemoNumber,
//       status: memos.status,
//       warehouseId: memos.warehouseId,
//       partyId: memos.partyId,
//       memoDate: memos.memoDate,
//       folderNumber: memos.folderNumber,
//       orderNumber: memos.orderNumber,
//       orderDate: memos.orderDate,
//       invoiceNumber: memos.invoiceNumber,
//       invoiceDate: memos.invoiceDate,
//       referenceNumber: memos.referenceNumber,
//       notes: memos.notes,
//       // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) خادمًا وواجهةً.
//       createdAt: memos.createdAt,
//       partyName: parties.name,
//       partyType: parties.type,
//       warehouseName: warehouses.name,
//     })
//     .from(memos)
//     .leftJoin(parties, eq(memos.partyId, parties.id))
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .where(eq(memos.id, id))
//     .limit(1);
//   if (!header) throw new Error("المذكرة غير موجودة.");
//   const items = await db
//     .select({
//       id: memoItems.id,
//       materialId: memoItems.materialId,
//       code: materials.code,
//       name: materials.name,
//       unit: materials.unit,
//       quantity: memoItems.quantity,
//       unitPrice: memoItems.unitPrice,
//       notes: memoItems.notes,
//     })
//     .from(memoItems)
//     .innerJoin(materials, eq(memoItems.materialId, materials.id))
//     .where(eq(memoItems.memoId, id));
//   return { ...header, items };
// }

// export async function getMemoDetailsByNumber(memoNumber: string) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const rows = await db
//     .select({ id: memos.id })
//     .from(memos)
//     .where(eq(memos.memoNumber, memoNumber.trim()))
//     .limit(2);
//   if (!rows.length) throw new Error("المذكرة غير موجودة.");
//   if (rows.length > 1)
//     throw new Error(
//       "هذا الرقم المتسلسل استُخدم أكثر من مرة بسبب تكرار الدورة من 1 إلى 50. افتح المذكرة المطلوبة من سجل المذكرات."
//     );
//   return getMemoDetails(rows[0].id);
// }

// export async function updateMemo(input: {
//   id: number;
//   classification: MemoClassification;
//   memoNumber: string;
//   warehouseId: number;
//   partyId?: number;
//   folderNumber?: string;
//   orderNumber?: string;
//   orderDate?: Date;
//   invoiceNumber?: string;
//   invoiceDate?: Date;
//   referenceNumber?: string;
//   memoDate: Date;
//   notes?: string;
//   updatedBy: number;
//   items: Array<{
//     materialId: number;
//     quantity: number;
//     unitPrice?: number;
//     notes?: string;
//   }>;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   if (!input.items.length)
//     throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
//   return db.transaction(async tx => {
//     const [memo] = await tx
//       .select({
//         id: memos.id,
//         type: memos.type,
//         status: memos.status,
//         memoNumber: memos.memoNumber,
//         folderNumber: memos.folderNumber,
//       })
//       .from(memos)
//       .where(eq(memos.id, input.id))
//       .limit(1);
//     if (!memo) throw new Error("المذكرة غير موجودة.");
//     const memoNumber = input.memoNumber.trim();
//     const folderNumber = input.folderNumber?.trim() || "";
//     if (!folderNumber)
//       throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
//     if (
//       !/^\d+$/.test(memoNumber) ||
//       Number(memoNumber) < 1 ||
//       Number(memoNumber) > MEMOS_PER_FOLDER
//     )
//       throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
//     if (!input.referenceNumber?.trim())
//       throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
//     if (input.partyId) {
//       const [party] = await tx
//         .select({ type: parties.type })
//         .from(parties)
//         .where(eq(parties.id, input.partyId))
//         .limit(1);
//       const allowed =
//         input.classification === "purchase"
//           ? ["supplier", "both"]
//           : input.classification === "transfer"
//             ? ["internal", "both"]
//             : ["recipient", "internal", "both"];
//       if (!party || !allowed.includes(party.type))
//         throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
//     }
//     const otherMemoRows = await tx
//       .select({
//         memoNumber: memos.memoNumber,
//         itemCount: count(memoItems.id),
//         type: memos.type,
//         notes: memos.notes,
//       })
//       .from(memos)
//       .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
//       .where(
//         and(
//           eq(memos.folderNumber, folderNumber),
//           sql`${memos.id} <> ${input.id}`
//         )
//       )
//       .groupBy(memos.id);
//     // تداخل الصفحات يُفحص ضمن اتجاه المذكرة كله في المجلد، لأن قيد قاعدة
//     // البيانات على (الاتجاه، المجلد، الرقم) لا يميّز بين التصنيفات.
//     const otherMemos = otherMemoRows.filter(row => row.type === memo.type);
//     const updatedPageCount = memoPageCount(input.items.length);
//     if (!memoSerialRangeFits(Number(memoNumber), updatedPageCount))
//       throw new Error(`عدد صفحات المذكرة يتجاوز الحد الأقصى للمجلد (${MEMOS_PER_FOLDER}).`);
//     const [currentItemsCount] = await tx
//       .select({ itemCount: count(memoItems.id) })
//       .from(memoItems)
//       .where(eq(memoItems.memoId, input.id))
//       .groupBy(memoItems.memoId);
//     const samePageRange =
//       memo.memoNumber === memoNumber &&
//       (memo.folderNumber ?? "") === folderNumber &&
//       memoPageCount(Number(currentItemsCount?.itemCount ?? 0)) ===
//         updatedPageCount;
//     if (
//       otherMemos.some(row =>
//         memoSerialRangesOverlap(
//           Number(memoNumber),
//           updatedPageCount,
//           Number(row.memoNumber),
//           memoPageCount(Number(row.itemCount))
//         )
//       ) && !samePageRange
//     )
//       throw new Error("تعديل المواد يتداخل مع أرقام صفحات مذكرة أخرى في المجلد.");
//     const financialNumber = input.referenceNumber?.trim() || null;
//     const oldMovements = await tx
//       .select()
//       .from(stockMovements)
//       .where(eq(stockMovements.memoId, input.id))
//       .for("update");
//     for (const movement of oldMovements) {
//       const [balance] = await tx
//         .select()
//         .from(inventoryBalances)
//         .where(
//           and(
//             eq(inventoryBalances.materialId, movement.materialId),
//             eq(inventoryBalances.warehouseId, movement.warehouseId),
//             movement.partyId === null
//               ? sql`${inventoryBalances.partyId} IS NULL`
//               : eq(inventoryBalances.partyId, movement.partyId)
//           )
//         )
//         .limit(1)
//         .for("update");
//       if (balance) {
//         await tx
//           .update(inventoryBalances)
//           .set({
//             onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
//           })
//           .where(eq(inventoryBalances.id, balance.id));
//       }
//     }
//     await tx.delete(stockMovements).where(eq(stockMovements.memoId, input.id));
//     await tx
//       .update(memos)
//       .set({
//         memoNumber: input.memoNumber.trim(),
//         warehouseId: input.warehouseId,
//         partyId: input.partyId ?? null,
//         folderNumber: folderNumber || null,
//         orderNumber: input.orderNumber?.trim() || null,
//         orderDate: input.orderDate ?? null,
//         invoiceNumber: input.invoiceNumber?.trim() || null,
//         invoiceDate: input.invoiceDate ?? null,
//         referenceNumber: financialNumber,
//         memoDate: input.memoDate,
//         notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
//       })
//       .where(eq(memos.id, input.id));
//     await tx.delete(memoItems).where(eq(memoItems.memoId, input.id));
//     await tx.insert(memoItems).values(
//       input.items.map(item => ({
//         memoId: input.id,
//         materialId: item.materialId,
//         quantity: String(item.quantity),
//         unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
//         notes: item.notes?.trim() || null,
//       }))
//     );
//     const updatedItems = await tx
//       .select()
//       .from(memoItems)
//       .where(eq(memoItems.memoId, input.id));
//     for (const item of updatedItems) {
//       const quantity = Number(item.quantity);
//       const [balance] = await tx
//         .select()
//         .from(inventoryBalances)
//         .where(
//           and(
//             eq(inventoryBalances.materialId, item.materialId),
//             eq(inventoryBalances.warehouseId, input.warehouseId)
//           )
//         )
//         .limit(1)
//         .for("update");
//       if (memo.type === "outbound" && (!balance || Number(balance.onHandQuantity) < quantity)) {
//         const [material] = await tx
//           .select({ name: materials.name, code: materials.code })
//           .from(materials)
//           .where(eq(materials.id, item.materialId))
//           .limit(1);
//         const available = Number(balance?.onHandQuantity ?? 0);
//         throw new Error(
//           `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
//         );
//       }
//       if (balance) {
//         const updatedQuantity = memo.type === "inbound"
//           ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
//           : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
//         await tx.update(inventoryBalances).set({ onHandQuantity: updatedQuantity }).where(eq(inventoryBalances.id, balance.id));
//       } else {
//         await tx.insert(inventoryBalances).values({
//           materialId: item.materialId,
//           warehouseId: input.warehouseId,
//           partyId: input.partyId ?? null,
//           openingQuantity: "0",
//           onHandQuantity: String(memo.type === "inbound" ? quantity : -quantity),
//           reservedQuantity: "0",
//         });
//       }
//       await tx.insert(stockMovements).values({
//         materialId: item.materialId,
//         warehouseId: input.warehouseId,
//         partyId: input.partyId ?? null,
//         memoId: input.id,
//         memoItemId: item.id,
//         movementType: memo.type,
//         quantityIn: String(memo.type === "inbound" ? quantity : 0),
//         quantityOut: String(memo.type === "outbound" ? quantity : 0),
//         occurredAt: input.memoDate,
//         createdBy: input.updatedBy,
//       });
//     }
//     await writeAdminAudit(tx, {
//       actorId: input.updatedBy,
//       action: "memo_created",
//       entityType: "memo",
//       entityId: input.id,
//       entityLabel: input.memoNumber.trim(),
//       details: `تعديل المذكرة: تحديث الرأس واستبدال ${input.items.length} مادة.`,
//     });
//     return { success: true as const, id: input.id };
//   });
// }

// export async function cancelMemo(id: number, cancelledBy: number) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [memo] = await tx
//       .select({
//         id: memos.id,
//         memoNumber: memos.memoNumber,
//         status: memos.status,
//         notes: memos.notes,
//       })
//       .from(memos)
//       .where(eq(memos.id, id))
//       .limit(1);
//     if (!memo) throw new Error("المذكرة غير موجودة.");
//     if (memo.status === "approved")
//       throw new Error(
//         "لا يمكن إلغاء مذكرة معتمدة؛ حفاظًا على سلامة الرصيد والحركة التاريخية."
//       );
//     await tx
//       .update(memos)
//       .set({
//         status: "cancelled",
//         reviewedBy: cancelledBy,
//         reviewedAt: new Date(),
//         notes: `${memo.notes || ""}${memo.notes ? " — " : ""}أُلغيت إداريًا دون حذف السجل.`,
//       })
//       .where(eq(memos.id, id));
//     await writeAdminAudit(tx, {
//       actorId: cancelledBy,
//       action: "memo_cancelled",
//       entityType: "memo",
//       entityId: id,
//       entityLabel: memo.memoNumber,
//       details: "إلغاء إداري للمذكرة من دون حذف سجلها.",
//     });
//     return { success: true as const };
//   });
// }

// export async function listInventoryBalances(options?: {
//   fromDate?: Date;
//   toDate?: Date;
//   search?: string;
//   limit?: number;
//   offset?: number;
//   onlyMoved?: boolean;
// }) {
//   const db = await getDb();
//   if (!db) return [];
//   const limit = options?.limit ?? 10_000;
//   const term = options?.search?.trim();
//   const materialSearch = term
//     ? or(
//       like(materials.code, `%${term}%`),
//       like(materials.name, `%${term}%`),
//       like(materials.barcode, `%${term}%`)
//     )
//     : undefined;
//   const pageMaterials = await db
//     .select({
//       id: materials.id,
//       code: materials.code,
//       name: materials.name,
//       description: materials.description,
//       unit: materials.unit,
//       minimumStock: materials.minimumStock,
//     })
//     .from(materials)
//     .where(materialSearch)
//     .orderBy(materials.code, materials.id)
//     .limit(limit)
//     .offset(options?.offset ?? 0);
//   if (!pageMaterials.length) return [];

//   const materialIds = pageMaterials.map(material => material.id);
//   const movementFilters = [inArray(stockMovements.materialId, materialIds)];
//   if (options?.fromDate)
//     movementFilters.push(gte(stockMovements.occurredAt, options.fromDate));
//   if (options?.toDate)
//     movementFilters.push(lte(stockMovements.occurredAt, options.toDate));
//   const openingMovementFilters = [
//     inArray(stockMovements.materialId, materialIds),
//   ];
//   if (options?.fromDate)
//     openingMovementFilters.push(
//       lt(stockMovements.occurredAt, options.fromDate)
//     );
//   const [balanceRows, movementRows, openingMovementRows] = await Promise.all([
//     db
//       .select({
//         id: inventoryBalances.id,
//         materialId: inventoryBalances.materialId,
//         warehouseId: inventoryBalances.warehouseId,
//         partyId: inventoryBalances.partyId,
//         openingQuantity: inventoryBalances.openingQuantity,
//         onHandQuantity: inventoryBalances.onHandQuantity,
//         warehouseName: warehouses.name,
//         partyName: parties.name,
//       })
//       .from(inventoryBalances)
//       .leftJoin(warehouses, eq(inventoryBalances.warehouseId, warehouses.id))
//       .leftJoin(parties, eq(inventoryBalances.partyId, parties.id))
//       .where(inArray(inventoryBalances.materialId, materialIds)),
//     db
//       .select({
//         materialId: stockMovements.materialId,
//         movementType: stockMovements.movementType,
//         quantityIn: stockMovements.quantityIn,
//         quantityOut: stockMovements.quantityOut,
//         notes: memos.notes,
//       })
//       .from(stockMovements)
//       .leftJoin(memos, eq(stockMovements.memoId, memos.id))
//       .where(and(...movementFilters)),
//     db
//       .select({
//         materialId: stockMovements.materialId,
//         quantityIn: stockMovements.quantityIn,
//         quantityOut: stockMovements.quantityOut,
//       })
//       .from(stockMovements)
//       .where(and(...openingMovementFilters)),
//   ]);

//   const inventoryRows = pageMaterials.map(material => {
//       const balances = balanceRows.filter(
//         row => row.materialId === material.id
//       );
//       const movements = movementRows.filter(
//         row => row.materialId === material.id
//       );
//       const openingMovements = openingMovementRows.filter(
//         row => row.materialId === material.id
//       );
//       const quantities = movements.reduce(
//         (total, row) => {
//           const quantityIn = Number(row.quantityIn ?? 0);
//           const quantityOut = Number(row.quantityOut ?? 0);
//           const notes = row.notes ?? "";
//           if (
//             row.movementType === "inbound" ||
//             row.movementType === "transfer_in"
//           )
//             total.inbound += quantityIn;
//           if (
//             row.movementType === "outbound" ||
//             row.movementType === "transfer_out"
//           )
//             total.outbound += quantityOut;
//           if (row.movementType === "inbound" && notes.includes("استلام"))
//             total.receipt += quantityIn;
//           if (
//             row.movementType === "inbound" &&
//             (notes.includes("إدخال") || notes.includes("إرجاع"))
//           )
//             total.returned += quantityIn;
//           return total;
//         },
//         { inbound: 0, outbound: 0, receipt: 0, returned: 0 }
//       );
//       const locations = Array.from(
//         new Set(
//           balances
//             .map(row => row.partyName || row.warehouseName)
//             .filter(Boolean)
//         )
//       );
//       const firstBalance = balances[0];
//       const storedOpeningQuantity = balances.reduce(
//         (total, row) => total + Number(row.openingQuantity ?? 0),
//         0
//       );
//       const openingQuantity =
//         storedOpeningQuantity +
//         (options?.fromDate
//           ? openingMovements.reduce(
//             (total, row) =>
//               total +
//               Number(row.quantityIn ?? 0) -
//               Number(row.quantityOut ?? 0),
//             0
//           )
//           : 0);
//       const periodInbound = movements.reduce(
//         (total, row) => total + Number(row.quantityIn ?? 0),
//         0
//       );
//       const periodOutbound = movements.reduce(
//         (total, row) => total + Number(row.quantityOut ?? 0),
//         0
//       );
//       const remainingQuantity =
//         openingQuantity + periodInbound - periodOutbound;
//       return {
//         id: firstBalance?.id ?? -material.id,
//         materialId: material.id,
//         materialIds: [material.id],
//         warehouseId: firstBalance?.warehouseId ?? 0,
//         partyId: firstBalance?.partyId ?? null,
//         code: material.code,
//         name: material.name,
//         description: material.description,
//         unit: material.unit,
//         openingQuantity: String(openingQuantity),
//         onHandQuantity: String(remainingQuantity),
//         minimumStock: material.minimumStock,
//         warehouseName:
//           locations.length <= 1
//             ? (locations[0] ?? "")
//             : "متعدد الجهات / المستودعات",
//         partyName: null,
//         inboundQuantity: String(quantities.inbound),
//         receiptQuantity: String(quantities.receipt),
//         returnQuantity: String(quantities.returned),
//         outboundQuantity: String(quantities.outbound),
//       };
//     // الجرد السنوي يعرض كل مادة لها رصيد تاريخي متبقٍ حتى تاريخ النهاية، حتى لو لم تتحرك خلال السنة.
//   });
//   return mergeInventoryRowsByMaterialCode(inventoryRows).filter(
//     row => Number(row.onHandQuantity) > 0
//   );
// }

// export async function listInventoryBalancePage(options?: {
//   fromDate?: Date;
//   toDate?: Date;
//   search?: string;
//   limit?: number;
//   offset?: number;
// }) {
//   const db = await getDb();
//   if (!db) return { rows: [], hasMore: false, total: 0 };
//   const pageSize = Math.min(Math.max(options?.limit ?? 20, 1), 100);
//   const offset = options?.offset ?? 0;
//   const allRows = await listInventoryBalances({
//     ...options,
//     limit: 20_000,
//     offset: 0,
//   });
//   const total = allRows.length;
//   const rows = allRows.slice(offset, offset + pageSize);
//   return { rows, hasMore: offset + rows.length < total, total };
// }

// export async function getMaterialWarehouseBalance(input: {
//   materialId?: number;
//   warehouseId?: number;
//   allowedWarehouseIds?: number[] | null;
// }) {
//   if (!input.materialId || !input.warehouseId) return null;
//   if (
//     Array.isArray(input.allowedWarehouseIds) &&
//     !input.allowedWarehouseIds.includes(input.warehouseId)
//   ) {
//     return null;
//   }
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const [[material], [warehouse], [balance]] = await Promise.all([
//     db
//       .select({
//         id: materials.id,
//         code: materials.code,
//         name: materials.name,
//         unit: materials.unit,
//       })
//       .from(materials)
//       .where(eq(materials.id, input.materialId))
//       .limit(1),
//     db
//       .select({ id: warehouses.id, name: warehouses.name })
//       .from(warehouses)
//       .where(eq(warehouses.id, input.warehouseId))
//       .limit(1),
//     db
//       .select({
//         quantity: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
//       })
//       .from(inventoryBalances)
//       .where(
//         and(
//           eq(inventoryBalances.materialId, input.materialId),
//           eq(inventoryBalances.warehouseId, input.warehouseId)
//         )
//       ),
//   ]);
//   if (!material || !warehouse) return null;
//   return {
//     materialId: material.id,
//     materialCode: material.code,
//     materialName: material.name,
//     unit: material.unit,
//     warehouseId: warehouse.id,
//     warehouseName: warehouse.name,
//     quantity: String(balance?.quantity ?? "0"),
//   };
// }

// export async function getMaterialWarehouseCostEstimate(input: {
//   materialId: number;
//   warehouseId: number;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const [latestPurchase] = await db
//     .select({
//       unitPrice: memoItems.unitPrice,
//       memoNumber: memos.memoNumber,
//       memoDate: memos.memoDate,
//     })
//     .from(memoItems)
//     .innerJoin(memos, eq(memoItems.memoId, memos.id))
//     .where(
//       and(
//         eq(memoItems.materialId, input.materialId),
//         eq(memos.warehouseId, input.warehouseId),
//         eq(memos.type, "inbound"),
//         eq(memos.status, "approved"),
//         gt(memos.id, 0),
//         sql`${memoItems.unitPrice} IS NOT NULL`,
//         sql`(${memos.notes} IS NULL OR (${memos.notes} NOT LIKE '%إدخال مواد قديمة%' AND ${memos.notes} NOT LIKE '%إرجاع%' AND ${memos.notes} NOT LIKE '%مرتجع%'))`
//       )
//     )
//     .orderBy(desc(memos.memoDate), desc(memos.id), desc(memoItems.id))
//     .limit(1);
//   return latestPurchase ?? null;
// }

// export async function getMaterialCard(input: {
//   materialId: number;
//   materialIds?: number[];
//   warehouseId?: number;
//   warehouseIds?: number[];
//   partyId?: number | null;
// }) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   const materialIds = Array.from(
//     new Set([input.materialId, ...(input.materialIds ?? [])])
//   );
//   const hasLocationScope = input.warehouseId !== undefined || input.warehouseIds !== undefined;
//   const balanceWarehouseFilters = input.warehouseId !== undefined
//     ? [eq(inventoryBalances.warehouseId, input.warehouseId)]
//     : input.warehouseIds !== undefined
//       ? [inArray(inventoryBalances.warehouseId, input.warehouseIds)]
//       : [];
//   const movementWarehouseFilters = input.warehouseId !== undefined
//     ? [eq(stockMovements.warehouseId, input.warehouseId)]
//     : input.warehouseIds !== undefined
//       ? [inArray(stockMovements.warehouseId, input.warehouseIds)]
//       : [];
//   const balancePartyFilters = input.partyId !== undefined
//     ? [sql`${inventoryBalances.partyId} <=> ${input.partyId}`]
//     : [];
//   const movementPartyFilters = input.partyId !== undefined
//     ? [sql`${stockMovements.partyId} <=> ${input.partyId}`]
//     : [];
//   const balances = await db
//     .select({
//       id: inventoryBalances.id,
//       openingQuantity: inventoryBalances.openingQuantity,
//     })
//     .from(inventoryBalances)
//     .where(and(
//       inArray(inventoryBalances.materialId, materialIds),
//       ...balanceWarehouseFilters,
//       ...balancePartyFilters,
//     ));
//   const [material] = await db
//     .select({
//       code: materials.code,
//       name: materials.name,
//       description: materials.description,
//       unit: materials.unit,
//       minimumStock: materials.minimumStock,
//     })
//     .from(materials)
//     .where(eq(materials.id, input.materialId))
//     .limit(1);
//   if (!material) throw new Error("لم يُعثر على المادة المحددة.");
//   const movementFields = {
//     memoNumber: memos.memoNumber,
//     sourceMemoNumber: memos.sourceMemoNumber,
//     folderNumber: memos.folderNumber,
//     memoDate: memos.memoDate,
//     occurredAt: stockMovements.occurredAt,
//     movementType: stockMovements.movementType,
//     quantityIn: stockMovements.quantityIn,
//     quantityOut: stockMovements.quantityOut,
//     partyName: parties.name,
//     // ملاحظات البطاقة تخص بند المادة في المذكرة، لا ملاحظات رأس المذكرة أو تصنيفها.
//     // للبيانات القديمة التي لا تحمل memoItemId نبحث عن بند المذكرة نفسها.
//     notes: sql<string | null>`COALESCE(
//       NULLIF(${memoItems.notes}, ''),
//       NULLIF((
//         SELECT fallbackItem.notes
//         FROM memoItems AS fallbackItem
//         WHERE fallbackItem.memoId = ${stockMovements.memoId}
//           AND fallbackItem.materialId = ${stockMovements.materialId}
//           AND ${stockMovements.memoItemId} IS NULL
//           AND fallbackItem.notes IS NOT NULL
//           AND TRIM(fallbackItem.notes) <> ''
//         ORDER BY
//           CASE
//             WHEN fallbackItem.quantity = CASE
//               WHEN ${stockMovements.quantityIn} > 0 THEN ${stockMovements.quantityIn}
//               ELSE ${stockMovements.quantityOut}
//             END
//             THEN 0
//             ELSE 1
//           END,
//           fallbackItem.id
//         LIMIT 1
//       ), '')
//     )`,
//   };
//   const movementBase = [
//     inArray(stockMovements.materialId, materialIds),
//     ...movementWarehouseFilters,
//   ];
//   const scopedMovements = await db
//     .select(movementFields)
//     .from(stockMovements)
//     .leftJoin(memos, eq(stockMovements.memoId, memos.id))
//     .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
//     .leftJoin(parties, eq(stockMovements.partyId, parties.id))
//     .where(
//       and(...movementBase, ...movementPartyFilters)
//     )
//     .orderBy(stockMovements.occurredAt, stockMovements.id);
//   // بعض الأرصدة التاريخية لا تحمل الجهة نفسها الموجودة على حركة المذكرة؛ لا نترك بطاقة المادة فارغة عند وجود حركات صحيحة للمادة والمستودع.
//   const movements =
//     scopedMovements.length > 0
//       ? scopedMovements
//       : await db
//         .select(movementFields)
//         .from(stockMovements)
//         .leftJoin(memos, eq(stockMovements.memoId, memos.id))
//         .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
//         .leftJoin(parties, eq(stockMovements.partyId, parties.id))
//         .where(and(...movementBase))
//         .orderBy(stockMovements.occurredAt, stockMovements.id);
//   return {
//     cardNumber: hasLocationScope ? (balances[0]?.id ?? null) : null,
//     openingQuantity: String(
//       balances.reduce(
//         (total, balance) => total + Number(balance.openingQuantity ?? 0),
//         0
//       )
//     ),
//     ...material,
//     movements,
//   };
// }

// export const dbSql = sql;

// export async function deleteMemo(
//   id: number,
//   deletedBy: number,
//   actorRole?: string
// ) {
//   const db = await getDb();
//   if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
//   return db.transaction(async tx => {
//     const [memo] = await tx
//       .select({
//         id: memos.id,
//         status: memos.status,
//         createdBy: memos.createdBy,
//         memoNumber: memos.memoNumber,
//       })
//       .from(memos)
//       .where(eq(memos.id, id))
//       .limit(1);
//     if (!memo) throw new Error("المذكرة غير موجودة.");
//     // الأدمن يحذف أي مذكرة مهما كانت حالتها (مع عكس حركات المخزون وتسجيل
//     // العملية في سجل الحركات). باقي الأدوار: المسودات فقط.
//     if (memo.status !== "draft" && actorRole !== "admin")
//       throw new Error(
//         "لا يمكن حذف مذكرة مرحّلة أو معتمدة إلا بحساب مدير؛ الحذف لغير المدير متاح للمسودات فقط حفاظًا على سلامة الرصيد والسجل التاريخي."
//       );
//     const movements = await tx
//       .select()
//       .from(stockMovements)
//       .where(eq(stockMovements.memoId, id))
//       .for("update");
//     for (const movement of movements) {
//       const [balance] = await tx
//         .select()
//         .from(inventoryBalances)
//         .where(
//           and(
//             eq(inventoryBalances.materialId, movement.materialId),
//             eq(inventoryBalances.warehouseId, movement.warehouseId),
//             movement.partyId === null
//               ? sql`${inventoryBalances.partyId} IS NULL`
//               : eq(inventoryBalances.partyId, movement.partyId)
//           )
//         )
//         .limit(1)
//         .for("update");
//       if (balance) {
//         await tx
//           .update(inventoryBalances)
//           .set({
//             onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
//           })
//           .where(eq(inventoryBalances.id, balance.id));
//       }
//     }
//     await tx.delete(stockMovements).where(eq(stockMovements.memoId, id));
//     await tx.delete(memoItems).where(eq(memoItems.memoId, id));
//     await tx
//       .delete(memoReconciliations)
//       .where(eq(memoReconciliations.memoId, id));
//     await tx.delete(memos).where(eq(memos.id, id));
//     await tx.insert(adminAuditLogs).values({
//       actorId: deletedBy,
//       action: "memo_deleted",
//       entityType: "memo",
//       entityId: id,
//       entityLabel: memo.memoNumber,
//       details: `حذف مذكرة بحالة ${memo.status} نهائيًا مع عكس ${movements.length} حركة مخزون على الأرصدة${actorRole === "admin" && memo.status !== "draft" ? " (حذف مدير لمذكرة مرحّلة)" : ""}.`,
//     });
//     return { success: true as const, deletedBy };
//   });
// }

// export async function listCoordinationIncoming(warehouseIds?: number[] | null) {
//   const db = await getDb();
//   if (!db) return [];
//   const rows = await db
//     .select({
//       id: memos.id,
//       memoNumber: memos.memoNumber,
//       memoDate: memos.memoDate,
//       status: memos.status,
//       warehouseId: memos.warehouseId,
//       warehouseName: warehouses.name,
//       relatedMemoId: memos.relatedMemoId,
//       notes: memos.notes,
//     })
//     .from(memos)
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .where(
//       and(
//         eq(memos.type, "inbound"),
//         eq(warehouses.name, "مستودع المنسقات"),
//         like(memos.notes, "إدخال تلقائي للمواد القديمة%")
//       )
//     )
//     .orderBy(desc(memos.memoDate), desc(memos.id));
//   if (!rows.length) return [];

//   const sourceIds = rows
//     .map(row => row.relatedMemoId)
//     .filter((id): id is number => id !== null && id > 0);
//   const sources = sourceIds.length
//     ? await db
//       .select({
//         id: memos.id,
//         memoNumber: memos.memoNumber,
//         warehouseId: memos.warehouseId,
//         warehouseName: warehouses.name,
//       })
//       .from(memos)
//       .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//       .where(inArray(memos.id, sourceIds))
//     : [];
//   const sourceById = new Map(sources.map(row => [row.id, row]));

//   return rows
//     .filter(row => {
//       const source = row.relatedMemoId
//         ? sourceById.get(row.relatedMemoId)
//         : undefined;
//       return (
//         source !== undefined &&
//         (warehouseIds == null || warehouseIds.includes(source.warehouseId))
//       );
//     })
//     .map(row => ({
//       ...row,
//       source: row.relatedMemoId
//         ? sourceById.get(row.relatedMemoId) ?? null
//         : null,
//     }));
// }

// export async function listFinanceReconciliationSummary(warehouseIds?: number[] | null) {
//   const db = await getDb();
//   if (!db) return [];
//   const conditions = warehouseIds?.length
//     ? [inArray(memos.warehouseId, warehouseIds)]
//     : [];
//   return db
//     .select({
//       reconciliationId: memoReconciliations.id,
//       status: memoReconciliations.status,
//       differenceAmount: memoReconciliations.differenceAmount,
//       matchedAt: memoReconciliations.matchedAt,
//       memoId: memos.id,
//       memoNumber: memos.memoNumber,
//       sourceMemoNumber: memos.sourceMemoNumber,
//       memoDate: memos.memoDate,
//       invoiceNumber: memos.invoiceNumber,
//       warehouseId: memos.warehouseId,
//       warehouseName: warehouses.name,
//       financialEntryId: financialEntries.id,
//       entryNumber: financialEntries.entryNumber,
//       disbursementNumber: financialEntries.disbursementNumber,
//       receiptMemoNumber: financialEntries.receiptMemoNumber,
//       financialAmount: financialEntries.amount,
//     })
//     .from(memoReconciliations)
//     .innerJoin(memos, eq(memoReconciliations.memoId, memos.id))
//     .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
//     .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
//     .where(conditions.length ? and(...conditions) : undefined)
//     .orderBy(desc(memoReconciliations.matchedAt), desc(memoReconciliations.id));
// }



import { randomUUID } from "node:crypto";
import {
  and,
  count,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  like,
  lt,
  lte,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  adminAuditLogs,
  financialEntries,
  colleges,
  inventoryBalances,
  materials,
  memoItems,
  memos,
  memoReconciliations,
  parties,
  stockMovements,
  users,
  userWarehouses,
  warehouses,
} from "../drizzle/schema";
import {
  MEMOS_PER_FOLDER,
  memoPageCount,
  memoSerialRangeFits,
  memoSerialRangesOverlap,
  nextAvailableMemoSerial,
} from "../shared/memoSerial";
import { classifyMemo } from "../shared/memoClassification";
import { ENV } from "./_core/env";
import {
  groupMaterialsByCode,
  mergeInventoryRowsByMaterialCode,
} from "./materialIdentity";
import { hashLocalPassword, isValidUsername, normalizeUsername } from "./localAuth";
import { assertRoleChangeAllowed } from "./userRoles";
let _db: ReturnType<typeof drizzle> | null = null;
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

  const [existing] = await db
    .select({ id: users.id, name: users.name })
    .from(users)
    .where(eq(users.openId, user.openId))
    .limit(1);
  const incomingName = typeof user.name === "string" ? user.name.trim() : "";
  const safeName = incomingName || existing?.name?.trim() || "";
  if (!safeName) throw new Error("لا يمكن حفظ المستخدم لأن اسمه غير متوفر.");

  const values: InsertUser = {
    openId: user.openId,
    name: safeName,
    lastSignedIn: new Date(),
  };
  const updateSet: Record<string, unknown> = {
    name: safeName,
    lastSignedIn: new Date(),
  };
  for (const field of ["email", "loginMethod"] as const) {
    if (user[field] !== undefined) {
      values[field] = user[field] ?? null;
      updateSet[field] = user[field] ?? null;
    }
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  await db
    .insert(users)
    .values(values)
    .onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({
      id: users.id,
      openId: users.openId,
      name: users.name,
      email: users.email,
      username: users.username,
      authVersion: users.authVersion,
      loginMethod: users.loginMethod,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
      lastSignedIn: users.lastSignedIn,
    })
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);
  return result[0];
}

/** تحديث آخر دخول للمستخدم الموجود فقط؛ لا ينشئ سجلاً جديداً. */
export async function touchUserLastSignedIn(openId: string) {
  const db = await getDb();
  if (!db) return;
  await db
    .update(users)
    .set({ lastSignedIn: new Date() })
    .where(eq(users.openId, openId));
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({
      id: users.id,
      openId: users.openId,
      name: users.name,
      email: users.email,
      username: users.username,
      authVersion: users.authVersion,
      loginMethod: users.loginMethod,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
      lastSignedIn: users.lastSignedIn,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);
  return result[0];
}

export async function getUserCredentialByUsername(username: string) {
  const db = await getDb();
  if (!db) return undefined;
  const [result] = await db
    .select({
      id: users.id,
      openId: users.openId,
      name: users.name,
      role: users.role,
      username: users.username,
      passwordHash: users.passwordHash,
      authVersion: users.authVersion,
    })
    .from(users)
    .where(eq(users.username, normalizeUsername(username)))
    .limit(1);
  return result;
}

export async function getWarehouseById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select({
      id: warehouses.id,
      code: warehouses.code,
      name: warehouses.name,
      isActive: warehouses.isActive,
    })
    .from(warehouses)
    .where(eq(warehouses.id, id))
    .limit(1);
  return result[0];
}

export async function listUsers() {
  const db = await getDb();
  if (!db) return [];
  const userRows = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      username: users.username,
      hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
      loginMethod: users.loginMethod,
      role: users.role,
      createdAt: users.createdAt,
      lastSignedIn: users.lastSignedIn,
    })
    .from(users)
    .orderBy(desc(users.lastSignedIn), desc(users.id));
  const assignments = await db
    .select({
      userId: userWarehouses.userId,
      warehouseId: warehouses.id,
      warehouseName: warehouses.name,
      isActive: warehouses.isActive,
    })
    .from(userWarehouses)
    .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
    .orderBy(warehouses.name);
  const byUser = new Map<number, typeof assignments>();
  for (const assignment of assignments) {
    const userAssignments = byUser.get(assignment.userId) ?? [];
    userAssignments.push(assignment);
    byUser.set(assignment.userId, userAssignments);
  }
  return userRows.map(row => {
    const userAssignments = byUser.get(row.id) ?? [];
    const lastAssignment = userAssignments[userAssignments.length - 1];
    return {
      ...row,
      warehouseIds: userAssignments.map(assignment => assignment.warehouseId),
      warehouseNames: userAssignments.map(assignment =>
        assignment.isActive ? assignment.warehouseName : `${assignment.warehouseName} (غير نشط)`
      ),
      warehouseId: lastAssignment?.warehouseId ?? null,
      warehouseName: userAssignments.map(assignment => assignment.warehouseName).join("، ") || null,
    };
  });
}

export async function listUserWarehouses(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: warehouses.id,
      code: warehouses.code,
      name: warehouses.name,
      isActive: warehouses.isActive,
    })
    .from(userWarehouses)
    .innerJoin(warehouses, eq(userWarehouses.warehouseId, warehouses.id))
    .where(and(eq(userWarehouses.userId, userId), eq(warehouses.isActive, true)))
    .orderBy(warehouses.name);
}

export async function createLocalUser(input: {
  name: string;
  email?: string;
  username: string;
  password: string;
  role: import("../drizzle/schema").WarehouseRole;
  warehouseIds: number[];
  actorId: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  if (!isValidUsername(input.username))
    throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
  const username = normalizeUsername(input.username);
  const warehouseIds = Array.from(new Set(input.warehouseIds));
  if (input.role !== "admin" && warehouseIds.length === 0)
    throw new Error("يجب إسناد مستودع واحد على الأقل لهذا الدور.");
  const assignedWarehouses = warehouseIds.length
    ? await db
      .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
      .from(warehouses)
      .where(inArray(warehouses.id, warehouseIds))
    : [];
  if (
    assignedWarehouses.length !== warehouseIds.length ||
    assignedWarehouses.some(warehouse => !warehouse.isActive)
  ) {
    throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
  }
  const normalizedEmail = input.email?.trim() || null;
  if (normalizedEmail) {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);
    if (existing) throw new Error("يوجد مستخدم بهذا البريد الإلكتروني.");
  }
  const [existingUsername] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  if (existingUsername) throw new Error("اسم المستخدم مستخدم مسبقًا.");
  const passwordHash = await hashLocalPassword(input.password);
  return db.transaction(async tx => {
    const result = await tx.insert(users).values({
      openId: `local-${randomUUID()}`,
      name: input.name.trim(),
      email: normalizedEmail,
      username,
      passwordHash,
      loginMethod: "local",
      role: input.role,
    });
    const id = Number(result[0].insertId);
    if (warehouseIds.length) {
      await tx.insert(userWarehouses).values(
        warehouseIds.map(warehouseId => ({
          userId: id,
          warehouseId,
          assignedBy: input.actorId,
          assignedAt: new Date(),
        }))
      );
    }
    await writeAdminAudit(tx, {
      actorId: input.actorId,
      action: "user_created",
      entityType: "user",
      entityId: id,
      entityLabel: input.name.trim() || username,
      details: `إضافة حساب محلي ${username} بالدور ${input.role} وإسناد المستودعات: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "جميع المستودعات (مدير)"}.`,
    });
    return { success: true as const, id };
  });
}

export async function updateUserAccess(input: {
  id: number;
  username: string;
  password?: string;
  role: import("../drizzle/schema").WarehouseRole;
  warehouseIds: number[];
  actorId: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  if (!isValidUsername(input.username))
    throw new Error("اسم المستخدم يجب أن يكون 3–64 محرفًا من الحروف والأرقام و(. _ -) دون مسافات.");
  const username = normalizeUsername(input.username);
  const warehouseIds = Array.from(new Set(input.warehouseIds));
  const [target] = await db
    .select({
      id: users.id,
      openId: users.openId,
      name: users.name,
      role: users.role,
      username: users.username,
      loginMethod: users.loginMethod,
      hasLocalPassword: sql<boolean>`${users.passwordHash} IS NOT NULL`,
    })
    .from(users)
    .where(eq(users.id, input.id))
    .limit(1);
  if (!target) throw new Error("المستخدم غير موجود.");

  const currentAssignments = await db
    .select({ warehouseId: userWarehouses.warehouseId })
    .from(userWarehouses)
    .where(eq(userWarehouses.userId, input.id));
  const currentIds = currentAssignments.map(row => row.warehouseId).sort((a, b) => a - b);
  const nextIds = [...warehouseIds].sort((a, b) => a - b);
  const assignmentsChanged =
    currentIds.length !== nextIds.length ||
    currentIds.some((warehouseId, index) => warehouseId !== nextIds[index]);

  if (input.actorId === target.id) {
    if (input.role !== target.role || assignmentsChanged) {
      throw new Error("لا يمكنك تغيير دورك أو إسناداتك بنفسك؛ اطلب ذلك من مدير آخر.");
    }
  } else {
    assertRoleChangeAllowed({
      actorId: input.actorId,
      targetId: target.id,
      targetOpenId: target.openId,
      ownerOpenId: ENV.ownerOpenId,
      role: input.role,
    });
  }

  const assignedWarehouses = warehouseIds.length
    ? await db
      .select({ id: warehouses.id, name: warehouses.name, isActive: warehouses.isActive })
      .from(warehouses)
      .where(inArray(warehouses.id, warehouseIds))
    : [];
  if (
    (assignmentsChanged && assignedWarehouses.length !== warehouseIds.length) ||
    (assignmentsChanged && assignedWarehouses.some(warehouse => !warehouse.isActive))
  ) {
    throw new Error("يوجد مستودع غير موجود أو غير نشط ضمن الاختيارات.");
  }
  if (
    input.role !== "admin" &&
    (warehouseIds.length === 0 || !assignedWarehouses.some(warehouse => warehouse.isActive))
  ) {
    throw new Error("يجب إسناد مستودع نشط واحد على الأقل لهذا الدور.");
  }
  const [usernameOwner] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);
  if (usernameOwner && usernameOwner.id !== target.id)
    throw new Error("اسم المستخدم مستخدم مسبقًا.");

  const passwordHash = input.password
    ? await hashLocalPassword(input.password)
    : undefined;
  await db.transaction(async tx => {
    await tx
      .update(users)
      .set({
        username,
        role: input.role,
        loginMethod:
          passwordHash || target.hasLocalPassword ? "local" : target.loginMethod,
        ...(passwordHash
          ? {
            passwordHash,
            authVersion: sql`${users.authVersion} + 1`,
          }
          : {}),
      })
      .where(eq(users.id, input.id));

    if (assignmentsChanged) {
      await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
      if (warehouseIds.length) {
        await tx.insert(userWarehouses).values(
          warehouseIds.map(warehouseId => ({
            userId: input.id,
            warehouseId,
            assignedBy: input.actorId,
            assignedAt: new Date(),
          }))
        );
      }
    }

    const details = [
      `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
      `المستودعات الجديدة: ${assignedWarehouses.map(warehouse => warehouse.name).join("، ") || "لا يوجد (مدير يرى الجميع)"}`,
      passwordHash ? "تم تعيين/إعادة تعيين كلمة مرور محلية." : "لم تتغير كلمة المرور.",
    ].join("؛ ");
    await writeAdminAudit(tx, {
      actorId: input.actorId,
      action: "user_role_changed",
      entityType: "user",
      entityId: target.id,
      entityLabel: target.name ?? username,
      details,
    });
  });
  return { success: true, passwordChanged: Boolean(passwordHash) } as const;
}

export async function updateUserRole(input: {
  id: number;
  role: import("../drizzle/schema").WarehouseRole;
  actorId: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  const [target] = await db
    .select({
      id: users.id,
      openId: users.openId,
      name: users.name,
      role: users.role,
    })
    .from(users)
    .where(eq(users.id, input.id))
    .limit(1);
  if (!target) throw new Error("المستخدم غير موجود.");
  assertRoleChangeAllowed({
    actorId: input.actorId,
    targetId: target.id,
    targetOpenId: target.openId,
    ownerOpenId: ENV.ownerOpenId,
    role: input.role,
  });
  await db.transaction(async tx => {
    await tx
      .update(users)
      .set({ role: input.role })
      .where(eq(users.id, input.id));
    await tx.insert(adminAuditLogs).values({
      actorId: input.actorId,
      action: "user_role_changed",
      entityType: "user",
      entityId: target.id,
      entityLabel: target.name ?? `#${target.id}`,
      details: `الدور السابق: ${target.role}؛ الدور الجديد: ${input.role}`,
    });
  });
  return { success: true } as const;
}

export async function updateUserWarehouse(input: {
  id: number;
  warehouseId: number;
  actorId: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  const warehouse = await getWarehouseById(input.warehouseId);
  if (!warehouse || !warehouse.isActive) {
    throw new Error("المستودع المحدد غير موجود أو غير نشط.");
  }
  const [target] = await db
    .select({ id: users.id, openId: users.openId, name: users.name })
    .from(users)
    .where(eq(users.id, input.id))
    .limit(1);
  if (!target) throw new Error("المستخدم غير موجود.");

  await db.transaction(async tx => {
    await tx.delete(userWarehouses).where(eq(userWarehouses.userId, input.id));
    await tx.insert(userWarehouses).values({
      userId: input.id,
      warehouseId: input.warehouseId,
      assignedBy: input.actorId,
      assignedAt: new Date(),
    });
    await tx.insert(adminAuditLogs).values({
      actorId: input.actorId,
      action: "user_role_changed",
      entityType: "user",
      entityId: target.id,
      entityLabel: target.name ?? `#${target.id}`,
      details: `تغيير المستودع المسند إلى: ${warehouse.name} (#${warehouse.id}).`,
    });
  });
  return { success: true } as const;
}

export async function listAdminAuditLogs(limit = 200) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: adminAuditLogs.id,
      action: adminAuditLogs.action,
      entityType: adminAuditLogs.entityType,
      entityId: adminAuditLogs.entityId,
      entityLabel: adminAuditLogs.entityLabel,
      details: adminAuditLogs.details,
      createdAt: adminAuditLogs.createdAt,
      actorId: users.id,
      actorName: users.name,
    })
    .from(adminAuditLogs)
    .innerJoin(users, eq(adminAuditLogs.actorId, users.id))
    .orderBy(desc(adminAuditLogs.createdAt), desc(adminAuditLogs.id))
    .limit(limit);
}

type AdminAuditInput = {
  actorId: number;
  action: string;
  entityType: string;
  entityId: number;
  entityLabel: string;
  details: string;
};
async function writeAdminAudit(tx: any, input: AdminAuditInput) {
  await tx.insert(adminAuditLogs).values(input);
}

export async function getWarehouseStatistics(
  input: {
    fromDate?: Date;
    toDate?: Date;
    allowedWarehouseIds?: number[] | null;
  } = {}
) {
  const allowedWarehouseIds = input.allowedWarehouseIds ?? null;
  if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
    return {
      topRequested: [],
      topConsumers: [],
      peakMonths: [],
      coordinationDamage: [],
      criticalMaterials: [],
    };
  const db = await getDb();
  if (!db)
    return {
      topRequested: [],
      topConsumers: [],
      peakMonths: [],
      coordinationDamage: [],
      criticalMaterials: [],
    };
  const dateConditions = [
    ...(input.fromDate ? [gte(memos.memoDate, input.fromDate)] : []),
    ...(input.toDate ? [lte(memos.memoDate, input.toDate)] : []),
    ...(allowedWarehouseIds
      ? [inArray(memos.warehouseId, allowedWarehouseIds)]
      : []),
  ];
  const [outboundRows, inboundRows, balanceRows, movementRows] =
    await Promise.all([
      db
        .select({
          memoId: memos.id,
          memoDate: memos.memoDate,
          partyId: memos.partyId,
          partyName: parties.name,
          materialId: materials.id,
          code: materials.code,
          name: materials.name,
          unit: materials.unit,
          quantity: memoItems.quantity,
          notes: memos.notes,
        })
        .from(memoItems)
        .innerJoin(memos, eq(memoItems.memoId, memos.id))
        .innerJoin(materials, eq(memoItems.materialId, materials.id))
        .leftJoin(parties, eq(memos.partyId, parties.id))
        .where(
          and(
            eq(memos.type, "outbound"),
            eq(memos.status, "approved"),
            ...dateConditions
          )
        )
        .limit(50_000),
      db
        .select({
          memoId: memos.id,
          memoDate: memos.memoDate,
          materialId: materials.id,
          quantity: memoItems.quantity,
        })
        .from(memoItems)
        .innerJoin(memos, eq(memoItems.memoId, memos.id))
        .innerJoin(materials, eq(memoItems.materialId, materials.id))
        .where(
          and(
            eq(memos.type, "inbound"),
            eq(memos.status, "approved"),
            ...dateConditions
          )
        )
        .limit(100_000),
      db
        .select({
          materialId: materials.id,
          code: materials.code,
          name: materials.name,
          unit: materials.unit,
          minimumStock: materials.minimumStock,
          balance: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
        })
        .from(materials)
        .leftJoin(
          inventoryBalances,
          allowedWarehouseIds
            ? and(
                eq(inventoryBalances.materialId, materials.id),
                inArray(inventoryBalances.warehouseId, allowedWarehouseIds)
              )
            : eq(inventoryBalances.materialId, materials.id)
        )
        .where(eq(materials.isActive, true))
        .groupBy(
          materials.id,
          materials.code,
          materials.name,
          materials.unit,
          materials.minimumStock
        ),
      db
        .select({ materialId: stockMovements.materialId })
        .from(stockMovements)
        .where(
          allowedWarehouseIds
            ? inArray(stockMovements.warehouseId, allowedWarehouseIds)
            : undefined
        )
        .limit(100_000),
    ]);
  const isCoordinationOrDamage = (notes: string | null) =>
    /تركيب|تنسيق|تلف|عطل|إتلاف/.test(notes ?? "");
  const deliveryRows = outboundRows.filter(
    row => !isCoordinationOrDamage(row.notes)
  );
  const aggregateMaterial = (rows: typeof outboundRows) => {
    const map = new Map<
      number,
      {
        materialId: number;
        code: string;
        name: string;
        unit: string;
        quantity: number;
        memoCount: number;
      }
    >();
    for (const row of rows) {
      const current = map.get(row.materialId) ?? {
        materialId: row.materialId,
        code: row.code,
        name: row.name,
        unit: row.unit,
        quantity: 0,
        memoCount: 0,
      };
      current.quantity += Number(row.quantity ?? 0);
      current.memoCount += 1;
      map.set(row.materialId, current);
    }
    return Array.from(map.values()).sort(
      (a, b) => b.quantity - a.quantity || b.memoCount - a.memoCount
    );
  };
  const consumerMap = new Map<
    number,
    {
      partyId: number | null;
      name: string | null;
      quantity: number;
      memoIds: Set<number>;
    }
  >();
  for (const row of deliveryRows) {
    const key = row.partyId ?? 0;
    const current = consumerMap.get(key) ?? {
      partyId: row.partyId,
      name: row.partyName,
      quantity: 0,
      memoIds: new Set<number>(),
    };
    current.quantity += Number(row.quantity ?? 0);
    current.memoIds.add(row.memoId);
    consumerMap.set(key, current);
  }
  const monthMap = new Map<
    string,
    { month: string; inbound: number; outbound: number; total: number }
  >();
  const addMonth = (
    date: Date | string,
    kind: "inbound" | "outbound",
    quantity: number
  ) => {
    const d = new Date(date);
    const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const current = monthMap.get(month) ?? {
      month,
      inbound: 0,
      outbound: 0,
      total: 0,
    };
    current[kind] += quantity;
    current.total += quantity;
    monthMap.set(month, current);
  };
  for (const row of inboundRows)
    addMonth(row.memoDate, "inbound", Number(row.quantity ?? 0));
  for (const row of deliveryRows)
    addMonth(row.memoDate, "outbound", Number(row.quantity ?? 0));
  const movementMaterialIds = new Set(movementRows.map(row => row.materialId));
  const periodMaterialIds = new Set([
    ...outboundRows.map(row => row.materialId),
    ...inboundRows.map(row => row.materialId),
  ]);
  const criticalMaterials = balanceRows
    .map(row => ({
      materialId: row.materialId,
      code: row.code,
      name: row.name,
      balance: Number(row.balance ?? 0),
      minimumStock: Number(row.minimumStock ?? 0),
      isCritical: Number(row.balance ?? 0) <= Number(row.minimumStock ?? 0),
      isStagnant: !movementMaterialIds.has(row.materialId),
    }))
    .filter(
      row =>
        ((!input.fromDate && !input.toDate) ||
          periodMaterialIds.has(row.materialId)) &&
        (row.isCritical || row.isStagnant) &&
        row.balance > 0
    )
    .sort(
      (a, b) =>
        Number(b.isCritical) - Number(a.isCritical) || a.balance - b.balance
    )
    .slice(0, 20);
  return {
    topRequested: aggregateMaterial(deliveryRows).slice(0, 5),
    topConsumers: Array.from(consumerMap.values())
      .map(row => ({
        partyId: row.partyId,
        name: row.name,
        quantity: row.quantity,
        memoCount: row.memoIds.size,
      }))
      .sort((a, b) => b.quantity - a.quantity),
    peakMonths: Array.from(monthMap.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 12),
    coordinationDamage: aggregateMaterial(
      outboundRows.filter(row => isCoordinationOrDamage(row.notes))
    ).slice(0, 10),
    criticalMaterials,
  };
}

export async function getDeliveredQuantityStatistics(
  input: {
    partyId?: number;
    materialId?: number;
    fromDate?: Date;
    toDate?: Date;
    allowedWarehouseIds?: number[] | null;
  } = {}
) {
  if (input.allowedWarehouseIds && input.allowedWarehouseIds.length === 0)
    return { quantity: 0, memoCount: 0, itemCount: 0 };
  const db = await getDb();
  if (!db) return { quantity: 0, memoCount: 0, itemCount: 0 };
  const conditions = [eq(memos.type, "outbound"), eq(memos.status, "approved")];
  if (input.partyId) conditions.push(eq(memos.partyId, input.partyId));
  if (input.materialId)
    conditions.push(eq(memoItems.materialId, input.materialId));
  if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
  if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
  if (input.allowedWarehouseIds)
    conditions.push(inArray(memos.warehouseId, input.allowedWarehouseIds));
  const rows = await db
    .select({ memoId: memos.id, quantity: memoItems.quantity })
    .from(memoItems)
    .innerJoin(memos, eq(memoItems.memoId, memos.id))
    .where(and(...conditions))
    .limit(50_000);
  return {
    quantity: rows.reduce((total, row) => total + Number(row.quantity ?? 0), 0),
    memoCount: new Set(rows.map(row => row.memoId)).size,
    itemCount: rows.length,
  };
}
export async function getWarehouseDashboard(
  allowedWarehouseIds?: number[] | null
) {
  const scoped = allowedWarehouseIds ?? null;
  const db = await getDb();
  if (!db) {
    return {
      available: false,
      materialCount: 0,
      balanceCount: 0,
      lowStockCount: 0,
      latestMemos: [],
      lowStock: [],
    };
  }

  const [
    materialTotal,
    warehouseTotal,
    balanceTotal,
    memoTotal,
    lowStockTotal,
    latestMemos,
    lowStock,
    mostUsedMaterials,
  ] = await Promise.all([
    db.select({ value: count() }).from(materials),
    scoped
      ? db
          .select({ value: count() })
          .from(warehouses)
          .where(inArray(warehouses.id, scoped))
      : db.select({ value: count() }).from(warehouses),
    scoped
      ? db
          .select({ value: count() })
          .from(inventoryBalances)
          .where(inArray(inventoryBalances.warehouseId, scoped))
      : db.select({ value: count() }).from(inventoryBalances),
    scoped
      ? db
          .select({ value: count() })
          .from(memos)
          .where(inArray(memos.warehouseId, scoped))
      : db.select({ value: count() }).from(memos),
    db
      .select({ value: count() })
      .from(materials)
      .innerJoin(
        inventoryBalances,
        eq(inventoryBalances.materialId, materials.id)
      )
      .where(
        scoped
          ? and(
              lt(inventoryBalances.onHandQuantity, materials.minimumStock),
              inArray(inventoryBalances.warehouseId, scoped)
            )
          : lt(inventoryBalances.onHandQuantity, materials.minimumStock)
      ),
    db
      .select({
        id: memos.id,
        memoNumber: memos.memoNumber,
        sourceMemoNumber: memos.sourceMemoNumber,
        type: memos.type,
        status: memos.status,
        memoDate: memos.memoDate,
        partyName: parties.name,
      })
      .from(memos)
      .leftJoin(parties, eq(memos.partyId, parties.id))
      .where(scoped ? inArray(memos.warehouseId, scoped) : undefined)
      .orderBy(desc(memos.memoDate))
      .limit(6),
    db
      .select({
        id: materials.id,
        code: materials.code,
        name: materials.name,
        unit: materials.unit,
        balance: inventoryBalances.onHandQuantity,
        minimumStock: materials.minimumStock,
      })
      .from(inventoryBalances)
      .innerJoin(materials, eq(inventoryBalances.materialId, materials.id))
      .where(
        and(
          eq(materials.isActive, true),
          lt(inventoryBalances.onHandQuantity, materials.minimumStock),
          ...(scoped
            ? [inArray(inventoryBalances.warehouseId, scoped)]
            : [])
        )
      )
      .limit(8),
    db
      .select({
        id: materials.id,
        code: materials.code,
        name: materials.name,
        unit: materials.unit,
        usageQuantity: sql<string>`coalesce(sum(${stockMovements.quantityOut}), 0)`,
        movementCount: count(stockMovements.id),
      })
      .from(stockMovements)
      .innerJoin(materials, eq(stockMovements.materialId, materials.id))
      .where(
        and(
          eq(materials.isActive, true),
          gt(stockMovements.quantityOut, "0"),
          ...(scoped ? [inArray(stockMovements.warehouseId, scoped)] : [])
        )
      )
      .groupBy(materials.id, materials.code, materials.name, materials.unit)
      .orderBy(
        desc(sql`sum(${stockMovements.quantityOut})`),
        desc(count(stockMovements.id))
      )
      .limit(8)
      .catch(error => {
        console.error("تعذر تحميل أكثر المواد استخدامًا في لوحة التحكم:", error);
        return [];
      }),
  ]);

  return {
    available: true,
    materialCount: materialTotal[0]?.value ?? 0,
    warehouseCount: warehouseTotal[0]?.value ?? 0,
    balanceCount: balanceTotal[0]?.value ?? 0,
    memoCount: memoTotal[0]?.value ?? 0,
    lowStockCount: lowStockTotal[0]?.value ?? 0,
    latestMemos,
    lowStock,
    mostUsedMaterials,
  };
}

export async function listMaterials(
  search = "",
  limit = 60,
  warehouseId?: number,
  allowedWarehouseIds?: number[] | null
) {
  const db = await getDb();
  if (!db) return [];
  const columns = {
    id: materials.id,
    code: materials.code,
    name: materials.name,
    description: materials.description,
    unit: materials.unit,
    barcode: materials.barcode,
    minimumStock: materials.minimumStock,
    isActive: materials.isActive,
  };
  const query = search.trim();
  const materialRows = query
    ? await db
      .select(columns)
      .from(materials)
      .where(
        or(
          like(materials.code, `%${query}%`),
          like(materials.name, `%${query}%`),
          like(materials.barcode, `%${query}%`)
        )
      )
      .limit(limit)
    : await db.select(columns).from(materials).limit(limit);
  if (!materialRows.length) return [];

  const balanceRows = await db
    .select({
      materialId: inventoryBalances.materialId,
      onHandQuantity: inventoryBalances.onHandQuantity,
    })
    .from(inventoryBalances)
    .where(and(
      inArray(
        inventoryBalances.materialId,
        materialRows.map(row => row.id)
      ),
      ...(warehouseId
        ? [eq(inventoryBalances.warehouseId, warehouseId)]
        : allowedWarehouseIds
          ? [inArray(inventoryBalances.warehouseId, allowedWarehouseIds)]
          : [])
    ));
  const currentQuantities = new Map<number, number>();
  for (const balance of balanceRows) {
    currentQuantities.set(
      balance.materialId,
      (currentQuantities.get(balance.materialId) ?? 0) +
      Number(balance.onHandQuantity ?? 0)
    );
  }
  return materialRows.map(material => ({
    ...material,
    currentQuantity: String(currentQuantities.get(material.id) ?? 0),
  }));
}

export async function listMaterialsPage(search = "", page = 1, pageSize = 20) {
  const db = await getDb();
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
  if (!db) return { items: [], total: 0, page: safePage, pageSize: safePageSize, totalPages: 0 };

  const columns = {
    id: materials.id,
    code: materials.code,
    name: materials.name,
    description: materials.description,
    unit: materials.unit,
    barcode: materials.barcode,
    minimumStock: materials.minimumStock,
    isActive: materials.isActive,
  };
  const query = search.trim().toLocaleLowerCase("en-US");
  const materialRows = await db
    .select(columns)
    .from(materials)
    .orderBy(materials.id);
  const materialMatchesSearch = (material: (typeof materialRows)[number]) =>
    [material.code, material.name, material.barcode].some(value =>
      String(value ?? "")
        .toLocaleLowerCase("en-US")
        .includes(query)
    );
  const materialGroups = groupMaterialsByCode(materialRows).filter(
    group => !query || group.rows.some(materialMatchesSearch)
  );
  const total = materialGroups.length;
  const totalPages = Math.ceil(total / safePageSize);
  const pageGroups = materialGroups.slice(
    (safePage - 1) * safePageSize,
    safePage * safePageSize
  );
  if (!pageGroups.length)
    return { items: [], total, page: safePage, pageSize: safePageSize, totalPages };

  const pageMaterialIds = pageGroups.flatMap(group =>
    group.rows.map(row => row.id)
  );
  const balanceRows = await db
    .select({
      materialId: inventoryBalances.materialId,
      onHandQuantity: inventoryBalances.onHandQuantity,
    })
    .from(inventoryBalances)
    .where(inArray(inventoryBalances.materialId, pageMaterialIds));
  const currentQuantities = new Map<number, number>();
  for (const balance of balanceRows) {
    currentQuantities.set(
      balance.materialId,
      (currentQuantities.get(balance.materialId) ?? 0) +
      Number(balance.onHandQuantity ?? 0)
    );
  }

  return {
    items: pageGroups.map(group => {
      const displayMaterial =
        query && !materialMatchesSearch(group.canonical)
          ? (group.rows.find(materialMatchesSearch) ?? group.canonical)
          : group.canonical;
      return {
        ...displayMaterial,
        currentQuantity: String(
          group.rows.reduce(
            (totalQuantity, material) =>
              totalQuantity + (currentQuantities.get(material.id) ?? 0),
            0
          )
        ),
      };
    }),
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

export async function createMaterial(
  input: {
    code: string;
    name: string;
    description?: string;
    unit: string;
    barcode?: string;
    minimumStock: number;
  },
  actorId: number
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const result = await tx.insert(materials).values({
      code: input.code.trim(),
      name: input.name.trim(),
      description: input.description?.trim() || null,
      unit: input.unit.trim(),
      barcode: input.barcode?.trim() || null,
      minimumStock: String(input.minimumStock),
      isActive: true,
    });
    const id = Number(result[0].insertId);
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error(
        "تعذر إنشاء المادة بمعرّف صحيح. تحقق من أن materials.id هو PRIMARY KEY وAUTO_INCREMENT، ثم أعد المحاولة."
      );
    }
    await writeAdminAudit(tx, {
      actorId,
      action: "material_created",
      entityType: "material",
      entityId: id,
      entityLabel: input.name.trim(),
      details: `إضافة مادة جديدة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
    });
    return { success: true as const, id };
  });
}

export async function updateMaterial(
  id: number,
  input: {
    code: string;
    name: string;
    description?: string;
    unit: string;
    barcode?: string;
    minimumStock: number;
  },
  actorId: number
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    await tx
      .update(materials)
      .set({
        code: input.code.trim(),
        name: input.name.trim(),
        description: input.description?.trim() || null,
        unit: input.unit.trim(),
        barcode: input.barcode?.trim() || null,
        minimumStock: String(input.minimumStock),
      })
      .where(eq(materials.id, id));
    await writeAdminAudit(tx, {
      actorId,
      action: "material_updated",
      entityType: "material",
      entityId: id,
      entityLabel: input.name.trim(),
      details: `تعديل بيانات المادة: الرمز ${input.code.trim()}؛ الوحدة ${input.unit.trim()}.`,
    });
    return { success: true as const };
  });
}

export async function deactivateMaterial(id: number, actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const [material] = await tx
      .select({ id: materials.id, name: materials.name, code: materials.code })
      .from(materials)
      .where(eq(materials.id, id))
      .limit(1);
    if (!material) throw new Error("المادة غير موجودة.");
    await tx
      .update(materials)
      .set({ isActive: false })
      .where(eq(materials.id, id));
    await writeAdminAudit(tx, {
      actorId,
      action: "material_deactivated",
      entityType: "material",
      entityId: id,
      entityLabel: material.name,
      details: `تعطيل المادة ذات الرمز ${material.code} دون حذف سجلها أو حركاتها التاريخية.`,
    });
    return { success: true as const };
  });
}

export async function deleteMaterial(id: number, deletedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const [material] = await tx
      .select({ id: materials.id, name: materials.name, code: materials.code })
      .from(materials)
      .where(eq(materials.id, id))
      .limit(1);
    if (!material) throw new Error("المادة غير موجودة.");
    const [memoItem] = await tx
      .select({ id: memoItems.id })
      .from(memoItems)
      .where(eq(memoItems.materialId, id))
      .limit(1);
    if (memoItem)
      throw new Error(
        `لا يمكن حذف المادة «${material.name}» نهائيًا لأنها ما تزال مستخدمة في مذكرة موجودة. احذف تلك المذكرة أولًا أو أزل المادة منها، أو عطّل المادة بدل حذفها.`
      );
    const [movement] = await tx
      .select({ id: stockMovements.id })
      .from(stockMovements)
      .where(eq(stockMovements.materialId, id))
      .limit(1);
    if (movement)
      throw new Error(
        `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها حركة مخزون تاريخية مسجلة، وتبقى محمية للحفاظ على سلامة السجل. يمكن تعطيلها بدل حذفها.`
      );
    // أرصدة صفرية متبقية من مذكرات محذوفة لا تمنع الحذف: تُنظَّف مع المادة.
    // أي رصيد غير صفري (افتتاحي/حالي/محجوز) يبقى مانعًا.
    const balances = await tx
      .select()
      .from(inventoryBalances)
      .where(eq(inventoryBalances.materialId, id))
      .for("update");
    const nonzero = balances.some(
      b =>
        Number(b.openingQuantity ?? 0) !== 0 ||
        Number(b.onHandQuantity ?? 0) !== 0 ||
        Number(b.reservedQuantity ?? 0) !== 0
    );
    if (nonzero)
      throw new Error(
        `لا يمكن حذف المادة «${material.name}» نهائيًا لأن لها رصيدًا غير صفري في المخزون. صفّر الرصيد أولًا أو عطّل المادة بدل حذفها.`
      );
    if (balances.length > 0)
      await tx
        .delete(inventoryBalances)
        .where(eq(inventoryBalances.materialId, id));
    await tx.delete(materials).where(eq(materials.id, id));
    await writeAdminAudit(tx, {
      actorId: deletedBy,
      action: "material_deleted",
      entityType: "material",
      entityId: id,
      entityLabel: material.name,
      details: `حذف نهائي لمادة غير مرتبطة: الرمز ${material.code}، مع تنظيف ${balances.length} رصيد صفري متبقٍ.`,
    });
    return { success: true as const };
  });
}

export async function getEntitiesOverview() {
  const db = await getDb();
  if (!db) return { warehouses: [], parties: [] };
  const [warehouseRows, partyRows] = await Promise.all([
    db
      .select({
        id: warehouses.id,
        code: warehouses.code,
        name: warehouses.name,
        kind: warehouses.kind,
        isActive: warehouses.isActive,
      })
      .from(warehouses)
      .limit(80),
    db
      .select({
        id: parties.id,
        legacyNumber: parties.legacyNumber,
        name: parties.name,
        type: parties.type,
        phone: parties.phone,
        isActive: parties.isActive,
      })
      .from(parties)
      .limit(80),
  ]);
  return { warehouses: warehouseRows, parties: partyRows };
}

export async function listWarehouses(search = "", limit = 200) {
  const db = await getDb();
  if (!db) return [];
  const columns = {
    id: warehouses.id,
    code: warehouses.code,
    name: warehouses.name,
    kind: warehouses.kind,
    notes: warehouses.notes,
    isActive: warehouses.isActive,
  };
  const term = search.trim();
  return term
    ? db
      .select(columns)
      .from(warehouses)
      .where(
        or(
          like(warehouses.code, `%${term}%`),
          like(warehouses.name, `%${term}%`)
        )
      )
      .limit(limit)
    : db.select(columns).from(warehouses).limit(limit);
}

export async function listParties(search = "", limit = 200) {
  const db = await getDb();
  if (!db) return [];
  const columns = {
    id: parties.id,
    legacyNumber: parties.legacyNumber,
    name: parties.name,
    type: parties.type,
    phone: parties.phone,
    address: parties.address,
    isActive: parties.isActive,
  };
  const term = search.trim();
  return term
    ? db
      .select(columns)
      .from(parties)
      .where(
        or(
          like(parties.name, `%${term}%`),
          like(parties.legacyNumber, `%${term}%`),
          like(parties.phone, `%${term}%`)
        )
      )
      .limit(limit)
    : db.select(columns).from(parties).limit(limit);
}

export async function createWarehouse(
  input: {
    code: string;
    name: string;
    // kind: "central" | "branch" | "storage";
    kind: "central" | "branch" | "storage" | null;
    notes?: string;
  },
  actorId: number
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const result = await tx.insert(warehouses).values({
      code: input.code.trim(),
      name: input.name.trim(),
      kind: input.kind,
      notes: input.notes?.trim() || null,
      isActive: true,
    });
    const id = Number(result[0].insertId);
    await writeAdminAudit(tx, {
      actorId,
      action: "warehouse_created",
      entityType: "warehouse",
      entityId: id,
      entityLabel: input.name.trim(),
      details: `إضافة مستودع جديد: الرمز ${input.code.trim()}؛النوع  ${input.kind ?? "غير محدد"}`,
    });
    return { success: true as const, id };
  });
}

export async function updateWarehouse(
  id: number,
  input: {
    code: string;
    name: string;
    // kind: "central" | "branch" | "storage";
    kind: "central" | "branch" | "storage" | null;
    notes?: string;
  },
  actorId: number
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    await tx
      .update(warehouses)
      .set({
        code: input.code.trim(),
        name: input.name.trim(),
        kind: input.kind,
        notes: input.notes?.trim() || null,
      })
      .where(eq(warehouses.id, id));
    await writeAdminAudit(tx, {
      actorId,
      action: "warehouse_updated",
      entityType: "warehouse",
      entityId: id,
      entityLabel: input.name.trim(),
      details: `تعديل المستودع: الرمز ${input.code.trim()}؛النوع ${input.kind ?? "غير محدد"}.`,
    });
    return { success: true as const };
  });
}

export async function deactivateWarehouse(id: number, actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const [warehouse] = await tx
      .select({ name: warehouses.name, code: warehouses.code })
      .from(warehouses)
      .where(eq(warehouses.id, id))
      .limit(1);
    if (!warehouse) throw new Error("المستودع غير موجود.");
    await tx
      .update(warehouses)
      .set({ isActive: false })
      .where(eq(warehouses.id, id));
    await writeAdminAudit(tx, {
      actorId,
      action: "warehouse_deactivated",
      entityType: "warehouse",
      entityId: id,
      entityLabel: warehouse.name,
      details: `تعطيل المستودع ذي الرمز ${warehouse.code} دون حذف سجلاته.`,
    });
    return { success: true as const };
  });
}

export async function deleteWarehouse(id: number, deletedBy: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const [warehouse] = await tx
      .select({
        id: warehouses.id,
        code: warehouses.code,
        name: warehouses.name,
      })
      .from(warehouses)
      .where(eq(warehouses.id, id))
      .limit(1);
    if (!warehouse) throw new Error("المستودع غير موجود.");
    const [memo] = await tx
      .select({ id: memos.id })
      .from(memos)
      .where(eq(memos.warehouseId, id))
      .limit(1);
    const [balance] = await tx
      .select({ id: inventoryBalances.id })
      .from(inventoryBalances)
      .where(eq(inventoryBalances.warehouseId, id))
      .limit(1);
    const [movement] = await tx
      .select({ id: stockMovements.id })
      .from(stockMovements)
      .where(eq(stockMovements.warehouseId, id))
      .limit(1);
    if (memo || balance || movement)
      throw new Error(
        "لا يمكن حذف هذا المستودع نهائيًا لأنه مرتبط بمذكرة أو رصيد أو حركة مخزون تاريخية."
      );
    await tx.delete(warehouses).where(eq(warehouses.id, id));
    await writeAdminAudit(tx, {
      actorId: deletedBy,
      action: "warehouse_deleted",
      entityType: "warehouse",
      entityId: id,
      entityLabel: warehouse.name,
      details: `حذف نهائي لمستودع غير مرتبط: الرمز ${warehouse.code}.`,
    });
    return { success: true as const };
  });
}

export async function createParty(
  input: {
    legacyNumber?: string;
    name: string;
    type: "supplier" | "recipient" | "both" | "internal";
    phone?: string;
    address?: string;
  },
  actorId: number
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const result = await tx.insert(parties).values({
      legacyNumber: input.legacyNumber?.trim() || null,
      name: input.name.trim(),
      type: input.type,
      phone: input.phone?.trim() || null,
      address: input.address?.trim() || null,
      isActive: true,
    });
    const id = Number(result[0].insertId);
    await writeAdminAudit(tx, {
      actorId,
      action: "party_created",
      entityType: "party",
      entityId: id,
      entityLabel: input.name.trim(),
      details: `إضافة جهة جديدة من نوع ${input.type}.`,
    });
    return { success: true as const, id };
  });
}

export async function updateParty(
  id: number,
  input: {
    legacyNumber?: string;
    name: string;
    type: "supplier" | "recipient" | "both" | "internal";
    phone?: string;
    address?: string;
  },
  actorId: number
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    await tx
      .update(parties)
      .set({
        legacyNumber: input.legacyNumber?.trim() || null,
        name: input.name.trim(),
        type: input.type,
        phone: input.phone?.trim() || null,
        address: input.address?.trim() || null,
      })
      .where(eq(parties.id, id));
    await writeAdminAudit(tx, {
      actorId,
      action: "party_updated",
      entityType: "party",
      entityId: id,
      entityLabel: input.name.trim(),
      details: `تعديل جهة من نوع ${input.type}.`,
    });
    return { success: true as const };
  });
}

export async function listColleges(search = "", limit = 200) {
  const db = await getDb();
  if (!db) return [];
  const term = search.trim();
  const columns = {
    id: colleges.id,
    code: colleges.code,
    name: colleges.name,
    notes: colleges.notes,
    isActive: colleges.isActive,
  };
  return term
    ? db
      .select(columns)
      .from(colleges)
      .where(
        or(like(colleges.name, `%${term}%`), like(colleges.code, `%${term}%`))
      )
      .limit(limit)
    : db.select(columns).from(colleges).limit(limit);
}

export async function createCollege(
  input: { code?: string; name: string; notes?: string },
  actorId: number
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const result = await tx.insert(colleges).values({
      code: input.code?.trim() || null,
      name: input.name.trim(),
      notes: input.notes?.trim() || null,
      isActive: true,
    });
    const id = Number(result[0].insertId);
    await writeAdminAudit(tx, {
      actorId,
      action: "college_created",
      entityType: "college",
      entityId: id,
      entityLabel: input.name.trim(),
      details: `إضافة كلية جديدة: الرمز ${input.code?.trim() || "غير محدد"}.`,
    });
    return { success: true as const, id };
  });
}

export async function updateCollege(
  id: number,
  input: { code?: string; name: string; notes?: string },
  actorId: number
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    await tx
      .update(colleges)
      .set({
        code: input.code?.trim() || null,
        name: input.name.trim(),
        notes: input.notes?.trim() || null,
      })
      .where(eq(colleges.id, id));
    await writeAdminAudit(tx, {
      actorId,
      action: "college_updated",
      entityType: "college",
      entityId: id,
      entityLabel: input.name.trim(),
      details: `تعديل كلية: الرمز ${input.code?.trim() || "غير محدد"}.`,
    });
    return { success: true as const };
  });
}

export async function deactivateCollege(id: number, actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const [college] = await tx
      .select({ name: colleges.name, code: colleges.code })
      .from(colleges)
      .where(eq(colleges.id, id))
      .limit(1);
    if (!college) throw new Error("الكلية غير موجودة.");
    await tx
      .update(colleges)
      .set({ isActive: false })
      .where(eq(colleges.id, id));
    await writeAdminAudit(tx, {
      actorId,
      action: "college_deactivated",
      entityType: "college",
      entityId: id,
      entityLabel: college.name,
      details: `تعطيل كلية: الرمز ${college.code || "غير محدد"}.`,
    });
    return { success: true as const };
  });
}

export async function deactivateParty(id: number, actorId: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const [party] = await tx
      .select({ name: parties.name })
      .from(parties)
      .where(eq(parties.id, id))
      .limit(1);
    if (!party) throw new Error("الجهة غير موجودة.");
    await tx.update(parties).set({ isActive: false }).where(eq(parties.id, id));
    await writeAdminAudit(tx, {
      actorId,
      action: "party_deactivated",
      entityType: "party",
      entityId: id,
      entityLabel: party.name,
      details: "تعطيل الجهة دون حذف مذكراتها أو سجلاتها التاريخية.",
    });
    return { success: true as const };
  });
}

type MemoClassification = "purchase" | "adjustment" | "transfer" | "return";

const legacyMemoClassification = (
  type: "inbound" | "outbound",
  notes?: string | null
): MemoClassification => {
  const value = notes ?? "";
  const marker = value.match(/__memo_classification:(purchase|adjustment|transfer|return)__/i);
  if (marker) return marker[1].toLowerCase() as MemoClassification;
  if (type === "outbound")
    return /تركيب|تنسيق|تحويل/.test(value) ? "transfer" : "adjustment";
  return /إدخال مواد قديمة|إرجاع|مرتجع/.test(value) ? "return" : "purchase";
};

export async function listMemos(type: "inbound" | "outbound", limit = 60) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({
      id: memos.id,
      memoNumber: memos.memoNumber,
      sourceMemoNumber: memos.sourceMemoNumber,
      type: memos.type,
      notes: memos.notes,
      status: memos.status,
      memoDate: memos.memoDate,
      // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) في قائمة المذكرات.
      createdAt: memos.createdAt,
      folderNumber: memos.folderNumber,
      orderNumber: memos.orderNumber,
      invoiceNumber: memos.invoiceNumber,
      referenceNumber: memos.referenceNumber,
      warehouseId: memos.warehouseId,
      partyName: parties.name,
      partyType: parties.type,
      warehouseName: warehouses.name,
    })
    .from(memos)
    .leftJoin(parties, eq(memos.partyId, parties.id))
    .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
    .where(eq(memos.type, type))
    .orderBy(desc(memos.memoDate))
    .limit(limit);
  return rows.map(row => ({
    ...row,
    classification: legacyMemoClassification(row.type, row.notes),
  }));
}

export async function createFinancialEntry(input: {
  entryNumber: string;
  entryDate: Date;
  warehouseId: number;
  invoiceNumber?: string;
  referenceNumber?: string;
  amount: number;
  currency?: string;
  description?: string;
  source?: "manual" | "excel" | "legacy";
  createdBy: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const result = await tx.insert(financialEntries).values({
      entryNumber: input.entryNumber.trim(),
      entryDate: input.entryDate,
      warehouseId: input.warehouseId,
      invoiceNumber: input.invoiceNumber?.trim() || null,
      referenceNumber: input.referenceNumber?.trim() || null,
      amount: String(input.amount),
      currency: input.currency?.trim() || "SYP",
      description: input.description?.trim() || null,
      source: input.source ?? "manual",
      createdBy: input.createdBy,
    });
    const id = Number(result[0].insertId);
    await writeAdminAudit(tx, {
      actorId: input.createdBy,
      action: "financial_entry_created",
      entityType: "import_batch",
      entityId: id,
      entityLabel: input.entryNumber.trim(),
      details: `إضافة قيد مالي بقيمة ${input.amount} ${input.currency ?? "SYP"}.`,
    });
    return { success: true as const, id };
  });
}

export async function listFinancialEntries(warehouseIds?: number[] | null) {
  const db = await getDb();
  if (!db) return [];
  const conditions = warehouseIds?.length
    ? [inArray(financialEntries.warehouseId, warehouseIds)]
    : [];
  return db
    .select({
      id: financialEntries.id,
      entryNumber: financialEntries.entryNumber,
      entryDate: financialEntries.entryDate,
      warehouseId: financialEntries.warehouseId,
      invoiceNumber: financialEntries.invoiceNumber,
      disbursementNumber: financialEntries.disbursementNumber,
      receiptMemoNumber: financialEntries.receiptMemoNumber,
      referenceNumber: financialEntries.referenceNumber,
      amount: financialEntries.amount,
      currency: financialEntries.currency,
      description: financialEntries.description,
      source: financialEntries.source,
      warehouseName: warehouses.name,
    })
    .from(financialEntries)
    .innerJoin(warehouses, eq(financialEntries.warehouseId, warehouses.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(financialEntries.entryDate), desc(financialEntries.id));
}

export async function reconcileMemo(
  memoId: number,
  matchedBy: number,
  requiredFinancialNumber?: string
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const [memo] = await tx
      .select({
        id: memos.id,
        type: memos.type,
        notes: memos.notes,
        status: memos.status,
        warehouseId: memos.warehouseId,
        memoNumber: memos.memoNumber,
        sourceMemoNumber: memos.sourceMemoNumber,
        invoiceNumber: memos.invoiceNumber,
        referenceNumber: memos.referenceNumber,
      })
      .from(memos)
      .where(eq(memos.id, memoId))
      .limit(1);
    if (!memo) throw new Error("المذكرة غير موجودة.");
    const financeNumber = memo.referenceNumber?.trim();
    const classification = legacyMemoClassification(memo.type, memo.notes);
    if (memo.status === "cancelled" || !financeNumber ||
        (classification !== "purchase" && classification !== "transfer")) {
      throw new Error("المطابقة متاحة فقط لمذكرات الاستلام والتركيب التي لديها رقم مالي.");
    }
    if (requiredFinancialNumber?.trim() && requiredFinancialNumber.trim() !== financeNumber) {
      throw new Error("الرقم المالي المدخل لا يطابق الرقم المالي المسجل على المذكرة.");
    }
    const [totals] = await tx
      .select({ total: sql<string>`coalesce(sum(${memoItems.quantity} * coalesce(${memoItems.unitPrice}, 0)), 0)` })
      .from(memoItems)
      .where(eq(memoItems.memoId, memoId));
    const internalWithoutLegacyPrefix = memo.memoNumber.replace(/^legacy[-_]/i, "");
    const importedMemoKey = internalWithoutLegacyPrefix.match(
      /^(?:SRC|CST)-(.+)-\d{8}-.+$/i
    );
    const dateSuffixedMemoKey = internalWithoutLegacyPrefix.match(/^(.+)-\d{8}$/);
    const displayMemoNumber =
      memo.sourceMemoNumber?.trim() ||
      importedMemoKey?.[1] ||
      dateSuffixedMemoKey?.[1] ||
      internalWithoutLegacyPrefix;
    const candidates = await tx
      .select()
      .from(financialEntries)
      .where(
        and(
          eq(financialEntries.warehouseId, memo.warehouseId),
          eq(financialEntries.referenceNumber, financeNumber)
        )
      )
      .limit(1);
    const entry = candidates[0];
    const memoTotal = Number(totals?.total ?? 0);
    const entryAmount = Number(entry?.amount ?? 0);
    const receiptMemoMatches =
      !entry?.receiptMemoNumber ||
      entry.receiptMemoNumber.trim() === displayMemoNumber.trim();
    const status = !entry
      ? "not_found"
      : receiptMemoMatches && Math.abs(memoTotal - entryAmount) < 0.01
        ? "matched"
        : "mismatch";
    const differenceAmount = entry ? memoTotal - entryAmount : memoTotal;
    await tx.delete(memoReconciliations).where(eq(memoReconciliations.memoId, memoId));
    await tx.insert(memoReconciliations).values({
      memoId,
      financialEntryId: entry?.id ?? null,
      status,
      differenceAmount: String(differenceAmount),
      matchedBy,
      matchedAt: new Date(),
      notes: status === "not_found"
        ? "لم يتم العثور على قيد مالي مطابق."
        : !receiptMemoMatches
          ? `رقم مذكرة الاستلام في المالية (${entry?.receiptMemoNumber}) لا يطابق مذكرة المستودع (${displayMemoNumber}).`
          : null,
    });
    await writeAdminAudit(tx, {
      actorId: matchedBy,
      action: "memo_reconciled",
      entityType: "memo",
      entityId: memoId,
      entityLabel: memo.memoNumber,
      details: `نتيجة المطابقة المالية: ${status}؛ الفرق ${differenceAmount}.`,
    });
    return {
      status,
      memoTotal,
      financialTotal: entry ? entryAmount : null,
      differenceAmount,
      financialEntry: entry ?? null,
    };
  });
}

export async function reconcileEligibleFinanceMemos(
  input: {
    warehouseIds?: number[] | null;
    financialNumber?: string;
    folderNumber?: string;
    year?: number;
  },
  matchedBy: number
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  if (Array.isArray(input.warehouseIds) && input.warehouseIds.length === 0) {
    return { total: 0, matched: 0, mismatch: 0, notFound: 0 };
  }

  const conditions = [
    ne(memos.status, "cancelled"),
    isNotNull(memos.referenceNumber),
    sql`trim(${memos.referenceNumber}) <> ''`,
  ];
  if (input.financialNumber?.trim())
    conditions.push(eq(memos.referenceNumber, input.financialNumber.trim()));
  if (input.folderNumber?.trim())
    conditions.push(eq(memos.folderNumber, input.folderNumber.trim()));
  if (input.year) {
    conditions.push(gte(memos.memoDate, new Date(Date.UTC(input.year, 0, 1))));
    conditions.push(lt(memos.memoDate, new Date(Date.UTC(input.year + 1, 0, 1))));
  }
  if (input.warehouseIds)
    conditions.push(inArray(memos.warehouseId, input.warehouseIds));

  const candidates = await db
    .select({
      id: memos.id,
      type: memos.type,
      notes: memos.notes,
      referenceNumber: memos.referenceNumber,
    })
    .from(memos)
    .where(and(...conditions))
    .orderBy(desc(memos.memoDate), desc(memos.id));
  const eligible = candidates.filter(row => {
    const classification = legacyMemoClassification(row.type, row.notes);
    return classification === "purchase" || classification === "transfer";
  });

  let matched = 0;
  let mismatch = 0;
  let notFound = 0;
  for (const memo of eligible) {
    const result = await reconcileMemo(memo.id, matchedBy, memo.referenceNumber ?? undefined);
    if (result.status === "matched") matched += 1;
    else if (result.status === "mismatch") mismatch += 1;
    else if (result.status === "not_found") notFound += 1;
  }
  return { total: eligible.length, matched, mismatch, notFound };
}

export async function getMemoReconciliation(memoId: number) {
  const db = await getDb();
  if (!db) return null;
  const [row] = await db
    .select({
      id: memoReconciliations.id,
      memoId: memoReconciliations.memoId,
      financialEntryId: memoReconciliations.financialEntryId,
      status: memoReconciliations.status,
      differenceAmount: memoReconciliations.differenceAmount,
      matchedAt: memoReconciliations.matchedAt,
      notes: memoReconciliations.notes,
      entryNumber: financialEntries.entryNumber,
      financialAmount: financialEntries.amount,
    })
    .from(memoReconciliations)
    .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
    .where(eq(memoReconciliations.memoId, memoId))
    .limit(1);
  return row ?? null;
}

export async function getNextMemoSerialNumber(
  type: "inbound" | "outbound" = "inbound",
  classification: MemoClassification = "purchase",
  folderNumber?: string
) {
  const db = await getDb();
  if (!db) return "1";
  const normalizedFolder = folderNumber?.trim();
  if (!normalizedFolder) return "1";
  // التسلسل داخل المجلد مستقل لكل نوع مذكرة: مذكرات نوع آخر في المجلد
  // نفسه لا تقدّم الرقم المقترح لهذا النوع.
  const rows = await db
    .select({
      memoNumber: memos.memoNumber,
      itemCount: count(memoItems.id),
      type: memos.type,
      notes: memos.notes,
    })
    .from(memos)
    .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
    .where(eq(memos.folderNumber, normalizedFolder))
    .groupBy(memos.id);
  // قيد قاعدة البيانات على (الاتجاه، المجلد، الرقم): الرقم المقترح يجب أن
  // يكون حرًا فعليًا في المجلد، لا رقم النوع التالي فقط.
  return String(
    nextAvailableMemoSerial(rows, type, classification) ??
      MEMOS_PER_FOLDER + 1
  );
}

export async function getNextMemoId() {
  const db = await getDb();
  if (!db) return "1";
  const [latestMemo] = await db
    .select({ id: memos.id })
    .from(memos)
    .orderBy(desc(memos.id))
    .limit(1);
  return String((latestMemo?.id ?? 0) + 1);
}

export async function listJournalLines(input: {
  type: "inbound" | "outbound";
  fromDate?: Date;
  toDate?: Date;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) return [];
  const conditions = [eq(memos.type, input.type), eq(memos.status, "approved")];
  if (input.fromDate) conditions.push(gte(memos.memoDate, input.fromDate));
  if (input.toDate) conditions.push(lte(memos.memoDate, input.toDate));
  return db
    .select({
      id: memoItems.id,
      memoId: memos.id,
      memoNumber: memos.memoNumber,
      memoDate: memos.memoDate,
      memoStatus: memos.status,
      notes: memos.notes,
      materialCode: materials.code,
      materialName: materials.name,
      materialDescription: materials.description,
      unit: materials.unit,
      warehouseId: memos.warehouseId,
      quantity: memoItems.quantity,
      partyName: parties.name,
      warehouseName: warehouses.name,
    })
    .from(memoItems)
    .innerJoin(memos, eq(memoItems.memoId, memos.id))
    .innerJoin(materials, eq(memoItems.materialId, materials.id))
    .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
    .leftJoin(parties, eq(memos.partyId, parties.id))
    .where(and(...conditions))
    .orderBy(memos.memoDate, memos.id, memoItems.id)
    .limit(input.limit ?? 10_000);
}

export async function createMemo(input: {
  type: "inbound" | "outbound";
  classification: MemoClassification;
  memoNumber: string;
  warehouseId: number;
  partyId?: number;
  folderNumber?: string;
  orderNumber?: string;
  orderDate?: Date;
  invoiceNumber?: string;
  invoiceDate?: Date;
  referenceNumber?: string;
  memoDate: Date;
  notes?: string;
  createdBy: number;
  items: Array<{
    materialId: number;
    quantity: number;
    unitPrice?: number;
    notes?: string;
  }>;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  if (input.items.length === 0)
    throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
  return db.transaction(async tx => {
    const status = "approved" as const;
    const postedAt = new Date();
    const memoNumber = input.memoNumber.trim();
    const folderNumber = input.folderNumber?.trim() || "";
    if (!folderNumber)
      throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
    if (
      !/^\d+$/.test(memoNumber) ||
      Number(memoNumber) < 1 ||
      Number(memoNumber) > MEMOS_PER_FOLDER
    )
      throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
    if (!input.referenceNumber?.trim())
      throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
    const sameNumberRows = await tx
      .select({ id: memos.id, type: memos.type, notes: memos.notes })
      .from(memos)
      .where(
        and(
          eq(memos.type, input.type),
          eq(memos.folderNumber, folderNumber),
          eq(memos.memoNumber, memoNumber)
        )
      );
    // if (sameNumberRows.length > 0)
    //   throw new Error(
    //     `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber} لمذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} أخرى. اختر رقمًا آخر أو حدّث النموذج ليقترح الرقم الحر التالي.`
    //   );

    const sameClassificationRows = sameNumberRows.filter(row =>
  classifyMemo({
    type: row.type,
    notes: row.notes,
    classification: undefined,
  }) === input.classification
);

if (sameClassificationRows.length > 0)
  throw new Error(
    `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber} لنوع المذكرة نفسه. اختر رقمًا آخر أو حدّث النموذج ليقترح الرقم الحر التالي.`
  );
    {
      const previousRows = await tx
        .select({
          memoNumber: memos.memoNumber,
          itemCount: count(memoItems.id),
          type: memos.type,
          notes: memos.notes,
        })
        .from(memos)
        .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
        .where(eq(memos.folderNumber, folderNumber))
        .groupBy(memos.id);
      const newPageCount = memoPageCount(input.items.length);
      const expectedSerial = nextAvailableMemoSerial(
        previousRows,
        input.type,
        input.classification,
        newPageCount
      );
      if (expectedSerial === null)
        throw new Error(`لا توجد أرقام صفحات حرة كافية لهذه المذكرة في المجلد ${folderNumber} (الحد الأقصى ${MEMOS_PER_FOLDER} صفحة). اختر مجلدًا آخر.`);
      if (Number(memoNumber) !== expectedSerial)
        throw new Error(`الرقم التسلسلي الحر التالي لهذا النوع في المجلد هو ${expectedSerial} (الأرقام قبله محجوزة لمذكرات أخرى في المجلد نفسه). حدّث النموذج ثم حاول مرة أخرى.`);
      if (!memoSerialRangeFits(expectedSerial, newPageCount))
        throw new Error(`المذكرة تحتاج إلى ${newPageCount} صفحات، ولا تكفي أرقام المجلد المتبقية. حد المجلد ${MEMOS_PER_FOLDER} صفحة.`);
    }
    if (input.partyId) {
      const [party] = await tx
        .select({ type: parties.type })
        .from(parties)
        .where(eq(parties.id, input.partyId))
        .limit(1);
      const allowed =
        input.classification === "purchase"
          ? ["supplier", "both"]
          : input.classification === "transfer"
            ? ["internal", "both"]
            : ["recipient", "internal", "both"];
      if (!party || !allowed.includes(party.type))
        throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
    }
    const financialNumber = input.referenceNumber?.trim() || null;
    let result;
    try {
      result = await tx.insert(memos).values({
      type: input.type,
      memoNumber,
      status,
      approvedBy: input.createdBy,
      approvedAt: postedAt,
      reviewedBy: input.createdBy,
      reviewedAt: postedAt,
      warehouseId: input.warehouseId,
      partyId: input.partyId ?? null,
      folderNumber: folderNumber || null,
      orderNumber: input.orderNumber?.trim() || null,
      orderDate: input.orderDate ?? null,
      invoiceNumber: input.invoiceNumber?.trim() || null,
      invoiceDate: input.invoiceDate ?? null,
      referenceNumber: financialNumber,
      memoDate: input.memoDate,
      notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
        createdBy: input.createdBy,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (/duplicate|memos_type_folder_number_uq|ER_DUP_ENTRY/i.test(message))
        throw new Error(
          `رقم المذكرة ${memoNumber} مستخدم مسبقًا في المجلد ${folderNumber}. حدّث النموذج ليقترح الرقم الحر التالي ثم حاول مرة أخرى.`
        );
      throw error;
    }
    const memoId = Number(result[0].insertId);
    await tx.insert(memoItems).values(
      input.items.map(item => ({
        memoId,
        materialId: item.materialId,
        quantity: String(item.quantity),
        unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
        notes: item.notes?.trim() || null,
      }))
    );
    const insertedItems = await tx
      .select()
      .from(memoItems)
      .where(eq(memoItems.memoId, memoId));
    for (const item of insertedItems) {
      const quantity = Number(item.quantity);
      const [balance] = await tx
        .select()
        .from(inventoryBalances)
        .where(
          and(
            eq(inventoryBalances.materialId, item.materialId),
            eq(inventoryBalances.warehouseId, input.warehouseId)
          )
        )
        .limit(1)
        .for("update");
      if (
        input.type === "outbound" &&
        (!balance || Number(balance.onHandQuantity) < quantity)
      ) {
        const [material] = await tx
          .select({ name: materials.name, code: materials.code })
          .from(materials)
          .where(eq(materials.id, item.materialId))
          .limit(1);
        const available = Number(balance?.onHandQuantity ?? 0);
        throw new Error(
          `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
        );
      }
      if (balance) {
        const updatedQuantity =
          input.type === "inbound"
            ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
            : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
        await tx
          .update(inventoryBalances)
          .set({ onHandQuantity: updatedQuantity })
          .where(eq(inventoryBalances.id, balance.id));
      } else {
        await tx.insert(inventoryBalances).values({
          materialId: item.materialId,
          warehouseId: input.warehouseId,
          partyId: input.partyId ?? null,
          openingQuantity: "0",
          onHandQuantity: String(quantity),
          reservedQuantity: "0",
        });
      }
      await tx.insert(stockMovements).values({
        materialId: item.materialId,
        warehouseId: input.warehouseId,
        partyId: input.partyId ?? null,
        memoId,
        memoItemId: item.id,
        movementType: input.type,
        quantityIn: String(input.type === "inbound" ? quantity : 0),
        quantityOut: String(input.type === "outbound" ? quantity : 0),
        occurredAt: input.memoDate,
        createdBy: input.createdBy,
      });
    }
    await writeAdminAudit(tx, {
      actorId: input.createdBy,
      action: "memo_created",
      entityType: "memo",
      entityId: memoId,
      entityLabel: memoNumber,
      details: `إنشاء مذكرة ${input.type === "inbound" ? "إدخال" : "تسليم"} وترحيل ${input.items.length} مادة إلى المخزون.`,
    });
    return { success: true as const, id: memoId, status };
  });
}

export async function getMemoDetails(id: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  const [header] = await db
    .select({
      id: memos.id,
      type: memos.type,
      memoNumber: memos.memoNumber,
      sourceMemoNumber: memos.sourceMemoNumber,
      status: memos.status,
      warehouseId: memos.warehouseId,
      partyId: memos.partyId,
      memoDate: memos.memoDate,
      folderNumber: memos.folderNumber,
      orderNumber: memos.orderNumber,
      orderDate: memos.orderDate,
      invoiceNumber: memos.invoiceNumber,
      invoiceDate: memos.invoiceDate,
      referenceNumber: memos.referenceNumber,
      notes: memos.notes,
      // لازم لمهلة تعديل أمين السر (شهر من الإنشاء) خادمًا وواجهةً.
      createdAt: memos.createdAt,
      partyName: parties.name,
      partyType: parties.type,
      warehouseName: warehouses.name,
    })
    .from(memos)
    .leftJoin(parties, eq(memos.partyId, parties.id))
    .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
    .where(eq(memos.id, id))
    .limit(1);
  if (!header) throw new Error("المذكرة غير موجودة.");
  const items = await db
    .select({
      id: memoItems.id,
      materialId: memoItems.materialId,
      code: materials.code,
      name: materials.name,
      unit: materials.unit,
      quantity: memoItems.quantity,
      unitPrice: memoItems.unitPrice,
      notes: memoItems.notes,
    })
    .from(memoItems)
    .innerJoin(materials, eq(memoItems.materialId, materials.id))
    .where(eq(memoItems.memoId, id));
  return { ...header, items };
}

export async function getMemoDetailsByNumber(memoNumber: string) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  const rows = await db
    .select({ id: memos.id })
    .from(memos)
    .where(eq(memos.memoNumber, memoNumber.trim()))
    .limit(2);
  if (!rows.length) throw new Error("المذكرة غير موجودة.");
  if (rows.length > 1)
    throw new Error(
      "هذا الرقم المتسلسل استُخدم أكثر من مرة بسبب تكرار الدورة من 1 إلى 50. افتح المذكرة المطلوبة من سجل المذكرات."
    );
  return getMemoDetails(rows[0].id);
}

export async function updateMemo(input: {
  id: number;
  classification: MemoClassification;
  memoNumber: string;
  warehouseId: number;
  partyId?: number;
  folderNumber?: string;
  orderNumber?: string;
  orderDate?: Date;
  invoiceNumber?: string;
  invoiceDate?: Date;
  referenceNumber?: string;
  memoDate: Date;
  notes?: string;
  updatedBy: number;
  items: Array<{
    materialId: number;
    quantity: number;
    unitPrice?: number;
    notes?: string;
  }>;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  if (!input.items.length)
    throw new Error("أضف بند مادة واحدًا على الأقل إلى المذكرة.");
  return db.transaction(async tx => {
    const [memo] = await tx
      .select({
        id: memos.id,
        type: memos.type,
        status: memos.status,
        memoNumber: memos.memoNumber,
        folderNumber: memos.folderNumber,
      })
      .from(memos)
      .where(eq(memos.id, input.id))
      .limit(1);
    if (!memo) throw new Error("المذكرة غير موجودة.");
    const memoNumber = input.memoNumber.trim();
    const folderNumber = input.folderNumber?.trim() || "";
    if (!folderNumber)
      throw new Error("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
    if (
      !/^\d+$/.test(memoNumber) ||
      Number(memoNumber) < 1 ||
      Number(memoNumber) > MEMOS_PER_FOLDER
    )
      throw new Error(`يجب أن يكون الرقم التسلسلي بين 1 و${MEMOS_PER_FOLDER}.`);
    if (!input.referenceNumber?.trim())
      throw new Error("الرقم المالي مطلوب ويجب إدخاله يدويًا.");
    if (input.partyId) {
      const [party] = await tx
        .select({ type: parties.type })
        .from(parties)
        .where(eq(parties.id, input.partyId))
        .limit(1);
      const allowed =
        input.classification === "purchase"
          ? ["supplier", "both"]
          : input.classification === "transfer"
            ? ["internal", "both"]
            : ["recipient", "internal", "both"];
      if (!party || !allowed.includes(party.type))
        throw new Error("نوع الجهة المختارة لا يطابق نوع المذكرة.");
    }
    const otherMemoRows = await tx
      .select({
        memoNumber: memos.memoNumber,
        itemCount: count(memoItems.id),
        type: memos.type,
        notes: memos.notes,
      })
      .from(memos)
      .leftJoin(memoItems, eq(memoItems.memoId, memos.id))
      .where(
        and(
          eq(memos.folderNumber, folderNumber),
          sql`${memos.id} <> ${input.id}`
        )
      )
      .groupBy(memos.id);
    // تداخل الصفحات يُفحص ضمن اتجاه المذكرة كله في المجلد، لأن قيد قاعدة
    // البيانات على (الاتجاه، المجلد، الرقم) لا يميّز بين التصنيفات.
    const otherMemos = otherMemoRows.filter(row => row.type === memo.type);
    const updatedPageCount = memoPageCount(input.items.length);
    if (!memoSerialRangeFits(Number(memoNumber), updatedPageCount))
      throw new Error(`عدد صفحات المذكرة يتجاوز الحد الأقصى للمجلد (${MEMOS_PER_FOLDER}).`);
    const [currentItemsCount] = await tx
      .select({ itemCount: count(memoItems.id) })
      .from(memoItems)
      .where(eq(memoItems.memoId, input.id))
      .groupBy(memoItems.memoId);
    const samePageRange =
      memo.memoNumber === memoNumber &&
      (memo.folderNumber ?? "") === folderNumber &&
      memoPageCount(Number(currentItemsCount?.itemCount ?? 0)) ===
        updatedPageCount;
    if (
      otherMemos.some(row =>
        memoSerialRangesOverlap(
          Number(memoNumber),
          updatedPageCount,
          Number(row.memoNumber),
          memoPageCount(Number(row.itemCount))
        )
      ) && !samePageRange
    )
      throw new Error("تعديل المواد يتداخل مع أرقام صفحات مذكرة أخرى في المجلد.");
    const financialNumber = input.referenceNumber?.trim() || null;
    const oldMovements = await tx
      .select()
      .from(stockMovements)
      .where(eq(stockMovements.memoId, input.id))
      .for("update");
    for (const movement of oldMovements) {
      const [balance] = await tx
        .select()
        .from(inventoryBalances)
        .where(
          and(
            eq(inventoryBalances.materialId, movement.materialId),
            eq(inventoryBalances.warehouseId, movement.warehouseId),
            movement.partyId === null
              ? sql`${inventoryBalances.partyId} IS NULL`
              : eq(inventoryBalances.partyId, movement.partyId)
          )
        )
        .limit(1)
        .for("update");
      if (balance) {
        await tx
          .update(inventoryBalances)
          .set({
            onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
          })
          .where(eq(inventoryBalances.id, balance.id));
      }
    }
    await tx.delete(stockMovements).where(eq(stockMovements.memoId, input.id));
    await tx
      .update(memos)
      .set({
        memoNumber: input.memoNumber.trim(),
        warehouseId: input.warehouseId,
        partyId: input.partyId ?? null,
        folderNumber: folderNumber || null,
        orderNumber: input.orderNumber?.trim() || null,
        orderDate: input.orderDate ?? null,
        invoiceNumber: input.invoiceNumber?.trim() || null,
        invoiceDate: input.invoiceDate ?? null,
        referenceNumber: financialNumber,
        memoDate: input.memoDate,
        notes: `__memo_classification:${input.classification}__${input.notes?.trim() ? ` ${input.notes.trim()}` : ""}`,
      })
      .where(eq(memos.id, input.id));
    await tx.delete(memoItems).where(eq(memoItems.memoId, input.id));
    await tx.insert(memoItems).values(
      input.items.map(item => ({
        memoId: input.id,
        materialId: item.materialId,
        quantity: String(item.quantity),
        unitPrice: item.unitPrice === undefined ? null : String(item.unitPrice),
        notes: item.notes?.trim() || null,
      }))
    );
    const updatedItems = await tx
      .select()
      .from(memoItems)
      .where(eq(memoItems.memoId, input.id));
    for (const item of updatedItems) {
      const quantity = Number(item.quantity);
      const [balance] = await tx
        .select()
        .from(inventoryBalances)
        .where(
          and(
            eq(inventoryBalances.materialId, item.materialId),
            eq(inventoryBalances.warehouseId, input.warehouseId)
          )
        )
        .limit(1)
        .for("update");
      if (memo.type === "outbound" && (!balance || Number(balance.onHandQuantity) < quantity)) {
        const [material] = await tx
          .select({ name: materials.name, code: materials.code })
          .from(materials)
          .where(eq(materials.id, item.materialId))
          .limit(1);
        const available = Number(balance?.onHandQuantity ?? 0);
        throw new Error(
          `لا يتوفر رصيد كافٍ للمادة «${material?.name ?? `#${item.materialId}`}» (الرمز ${material?.code ?? item.materialId}). المتاح: ${available}، المطلوب: ${quantity}.`
        );
      }
      if (balance) {
        const updatedQuantity = memo.type === "inbound"
          ? sql`${inventoryBalances.onHandQuantity} + ${quantity}`
          : sql`${inventoryBalances.onHandQuantity} - ${quantity}`;
        await tx.update(inventoryBalances).set({ onHandQuantity: updatedQuantity }).where(eq(inventoryBalances.id, balance.id));
      } else {
        await tx.insert(inventoryBalances).values({
          materialId: item.materialId,
          warehouseId: input.warehouseId,
          partyId: input.partyId ?? null,
          openingQuantity: "0",
          onHandQuantity: String(memo.type === "inbound" ? quantity : -quantity),
          reservedQuantity: "0",
        });
      }
      await tx.insert(stockMovements).values({
        materialId: item.materialId,
        warehouseId: input.warehouseId,
        partyId: input.partyId ?? null,
        memoId: input.id,
        memoItemId: item.id,
        movementType: memo.type,
        quantityIn: String(memo.type === "inbound" ? quantity : 0),
        quantityOut: String(memo.type === "outbound" ? quantity : 0),
        occurredAt: input.memoDate,
        createdBy: input.updatedBy,
      });
    }
    await writeAdminAudit(tx, {
      actorId: input.updatedBy,
      action: "memo_created",
      entityType: "memo",
      entityId: input.id,
      entityLabel: input.memoNumber.trim(),
      details: `تعديل المذكرة: تحديث الرأس واستبدال ${input.items.length} مادة.`,
    });
    return { success: true as const, id: input.id };
  });
}

export async function cancelMemo(id: number, cancelledBy: number) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const [memo] = await tx
      .select({
        id: memos.id,
        memoNumber: memos.memoNumber,
        status: memos.status,
        notes: memos.notes,
      })
      .from(memos)
      .where(eq(memos.id, id))
      .limit(1);
    if (!memo) throw new Error("المذكرة غير موجودة.");
    if (memo.status === "approved")
      throw new Error(
        "لا يمكن إلغاء مذكرة معتمدة؛ حفاظًا على سلامة الرصيد والحركة التاريخية."
      );
    await tx
      .update(memos)
      .set({
        status: "cancelled",
        reviewedBy: cancelledBy,
        reviewedAt: new Date(),
        notes: `${memo.notes || ""}${memo.notes ? " — " : ""}أُلغيت إداريًا دون حذف السجل.`,
      })
      .where(eq(memos.id, id));
    await writeAdminAudit(tx, {
      actorId: cancelledBy,
      action: "memo_cancelled",
      entityType: "memo",
      entityId: id,
      entityLabel: memo.memoNumber,
      details: "إلغاء إداري للمذكرة من دون حذف سجلها.",
    });
    return { success: true as const };
  });
}

export async function listInventoryBalances(options?: {
  fromDate?: Date;
  toDate?: Date;
  search?: string;
  limit?: number;
  offset?: number;
  onlyMoved?: boolean;
}) {
  const db = await getDb();
  if (!db) return [];
  const limit = options?.limit ?? 10_000;
  const term = options?.search?.trim();
  const materialSearch = term
    ? or(
      like(materials.code, `%${term}%`),
      like(materials.name, `%${term}%`),
      like(materials.barcode, `%${term}%`)
    )
    : undefined;
  const pageMaterials = await db
    .select({
      id: materials.id,
      code: materials.code,
      name: materials.name,
      description: materials.description,
      unit: materials.unit,
      minimumStock: materials.minimumStock,
    })
    .from(materials)
    .where(materialSearch)
    .orderBy(materials.code, materials.id)
    .limit(limit)
    .offset(options?.offset ?? 0);
  if (!pageMaterials.length) return [];

  const materialIds = pageMaterials.map(material => material.id);
  const movementFilters = [inArray(stockMovements.materialId, materialIds)];
  if (options?.fromDate)
    movementFilters.push(gte(stockMovements.occurredAt, options.fromDate));
  if (options?.toDate)
    movementFilters.push(lte(stockMovements.occurredAt, options.toDate));
  const openingMovementFilters = [
    inArray(stockMovements.materialId, materialIds),
  ];
  if (options?.fromDate)
    openingMovementFilters.push(
      lt(stockMovements.occurredAt, options.fromDate)
    );
  const [balanceRows, movementRows, openingMovementRows] = await Promise.all([
    db
      .select({
        id: inventoryBalances.id,
        materialId: inventoryBalances.materialId,
        warehouseId: inventoryBalances.warehouseId,
        partyId: inventoryBalances.partyId,
        openingQuantity: inventoryBalances.openingQuantity,
        onHandQuantity: inventoryBalances.onHandQuantity,
        warehouseName: warehouses.name,
        partyName: parties.name,
      })
      .from(inventoryBalances)
      .leftJoin(warehouses, eq(inventoryBalances.warehouseId, warehouses.id))
      .leftJoin(parties, eq(inventoryBalances.partyId, parties.id))
      .where(inArray(inventoryBalances.materialId, materialIds)),
    db
      .select({
        materialId: stockMovements.materialId,
        movementType: stockMovements.movementType,
        quantityIn: stockMovements.quantityIn,
        quantityOut: stockMovements.quantityOut,
        notes: memos.notes,
      })
      .from(stockMovements)
      .leftJoin(memos, eq(stockMovements.memoId, memos.id))
      .where(and(...movementFilters)),
    db
      .select({
        materialId: stockMovements.materialId,
        quantityIn: stockMovements.quantityIn,
        quantityOut: stockMovements.quantityOut,
      })
      .from(stockMovements)
      .where(and(...openingMovementFilters)),
  ]);

  const inventoryRows = pageMaterials.map(material => {
      const balances = balanceRows.filter(
        row => row.materialId === material.id
      );
      const movements = movementRows.filter(
        row => row.materialId === material.id
      );
      const openingMovements = openingMovementRows.filter(
        row => row.materialId === material.id
      );
      const quantities = movements.reduce(
        (total, row) => {
          const quantityIn = Number(row.quantityIn ?? 0);
          const quantityOut = Number(row.quantityOut ?? 0);
          const notes = row.notes ?? "";
          if (
            row.movementType === "inbound" ||
            row.movementType === "transfer_in"
          )
            total.inbound += quantityIn;
          if (
            row.movementType === "outbound" ||
            row.movementType === "transfer_out"
          )
            total.outbound += quantityOut;
          if (row.movementType === "inbound" && notes.includes("استلام"))
            total.receipt += quantityIn;
          if (
            row.movementType === "inbound" &&
            (notes.includes("إدخال") || notes.includes("إرجاع"))
          )
            total.returned += quantityIn;
          return total;
        },
        { inbound: 0, outbound: 0, receipt: 0, returned: 0 }
      );
      const locations = Array.from(
        new Set(
          balances
            .map(row => row.partyName || row.warehouseName)
            .filter(Boolean)
        )
      );
      const firstBalance = balances[0];
      const storedOpeningQuantity = balances.reduce(
        (total, row) => total + Number(row.openingQuantity ?? 0),
        0
      );
      const openingQuantity =
        storedOpeningQuantity +
        (options?.fromDate
          ? openingMovements.reduce(
            (total, row) =>
              total +
              Number(row.quantityIn ?? 0) -
              Number(row.quantityOut ?? 0),
            0
          )
          : 0);
      const periodInbound = movements.reduce(
        (total, row) => total + Number(row.quantityIn ?? 0),
        0
      );
      const periodOutbound = movements.reduce(
        (total, row) => total + Number(row.quantityOut ?? 0),
        0
      );
      const remainingQuantity =
        openingQuantity + periodInbound - periodOutbound;
      return {
        id: firstBalance?.id ?? -material.id,
        materialId: material.id,
        materialIds: [material.id],
        warehouseId: firstBalance?.warehouseId ?? 0,
        partyId: firstBalance?.partyId ?? null,
        code: material.code,
        name: material.name,
        description: material.description,
        unit: material.unit,
        openingQuantity: String(openingQuantity),
        onHandQuantity: String(remainingQuantity),
        minimumStock: material.minimumStock,
        warehouseName:
          locations.length <= 1
            ? (locations[0] ?? "")
            : "متعدد الجهات / المستودعات",
        partyName: null,
        inboundQuantity: String(quantities.inbound),
        receiptQuantity: String(quantities.receipt),
        returnQuantity: String(quantities.returned),
        outboundQuantity: String(quantities.outbound),
      };
    // الجرد السنوي يعرض كل مادة لها رصيد تاريخي متبقٍ حتى تاريخ النهاية، حتى لو لم تتحرك خلال السنة.
  });
  return mergeInventoryRowsByMaterialCode(inventoryRows).filter(
    row => Number(row.onHandQuantity) > 0
  );
}

export async function listInventoryBalancePage(options?: {
  fromDate?: Date;
  toDate?: Date;
  search?: string;
  limit?: number;
  offset?: number;
}) {
  const db = await getDb();
  if (!db) return { rows: [], hasMore: false, total: 0 };
  const pageSize = Math.min(Math.max(options?.limit ?? 20, 1), 100);
  const offset = options?.offset ?? 0;
  const allRows = await listInventoryBalances({
    ...options,
    limit: 20_000,
    offset: 0,
  });
  const total = allRows.length;
  const rows = allRows.slice(offset, offset + pageSize);
  return { rows, hasMore: offset + rows.length < total, total };
}

export async function getMaterialWarehouseBalance(input: {
  materialId?: number;
  warehouseId?: number;
  allowedWarehouseIds?: number[] | null;
}) {
  if (!input.materialId || !input.warehouseId) return null;
  if (
    Array.isArray(input.allowedWarehouseIds) &&
    !input.allowedWarehouseIds.includes(input.warehouseId)
  ) {
    return null;
  }
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  const [[material], [warehouse], [balance]] = await Promise.all([
    db
      .select({
        id: materials.id,
        code: materials.code,
        name: materials.name,
        unit: materials.unit,
      })
      .from(materials)
      .where(eq(materials.id, input.materialId))
      .limit(1),
    db
      .select({ id: warehouses.id, name: warehouses.name })
      .from(warehouses)
      .where(eq(warehouses.id, input.warehouseId))
      .limit(1),
    db
      .select({
        quantity: sql<string>`coalesce(sum(${inventoryBalances.onHandQuantity}), 0)`,
      })
      .from(inventoryBalances)
      .where(
        and(
          eq(inventoryBalances.materialId, input.materialId),
          eq(inventoryBalances.warehouseId, input.warehouseId)
        )
      ),
  ]);
  if (!material || !warehouse) return null;
  return {
    materialId: material.id,
    materialCode: material.code,
    materialName: material.name,
    unit: material.unit,
    warehouseId: warehouse.id,
    warehouseName: warehouse.name,
    quantity: String(balance?.quantity ?? "0"),
  };
}

export async function getMaterialWarehouseCostEstimate(input: {
  materialId: number;
  warehouseId: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  const [latestPurchase] = await db
    .select({
      unitPrice: memoItems.unitPrice,
      memoNumber: memos.memoNumber,
      memoDate: memos.memoDate,
    })
    .from(memoItems)
    .innerJoin(memos, eq(memoItems.memoId, memos.id))
    .where(
      and(
        eq(memoItems.materialId, input.materialId),
        eq(memos.warehouseId, input.warehouseId),
        eq(memos.type, "inbound"),
        eq(memos.status, "approved"),
        gt(memos.id, 0),
        sql`${memoItems.unitPrice} IS NOT NULL`,
        sql`(${memos.notes} IS NULL OR (${memos.notes} NOT LIKE '%إدخال مواد قديمة%' AND ${memos.notes} NOT LIKE '%إرجاع%' AND ${memos.notes} NOT LIKE '%مرتجع%'))`
      )
    )
    .orderBy(desc(memos.memoDate), desc(memos.id), desc(memoItems.id))
    .limit(1);
  return latestPurchase ?? null;
}

export async function getMaterialCard(input: {
  materialId: number;
  materialIds?: number[];
  warehouseId?: number;
  warehouseIds?: number[];
  partyId?: number | null;
}) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  const materialIds = Array.from(
    new Set([input.materialId, ...(input.materialIds ?? [])])
  );
  const hasLocationScope = input.warehouseId !== undefined || input.warehouseIds !== undefined;
  const balanceWarehouseFilters = input.warehouseId !== undefined
    ? [eq(inventoryBalances.warehouseId, input.warehouseId)]
    : input.warehouseIds !== undefined
      ? [inArray(inventoryBalances.warehouseId, input.warehouseIds)]
      : [];
  const movementWarehouseFilters = input.warehouseId !== undefined
    ? [eq(stockMovements.warehouseId, input.warehouseId)]
    : input.warehouseIds !== undefined
      ? [inArray(stockMovements.warehouseId, input.warehouseIds)]
      : [];
  const balancePartyFilters = input.partyId !== undefined
    ? [sql`${inventoryBalances.partyId} <=> ${input.partyId}`]
    : [];
  const movementPartyFilters = input.partyId !== undefined
    ? [sql`${stockMovements.partyId} <=> ${input.partyId}`]
    : [];
  const balances = await db
    .select({
      id: inventoryBalances.id,
      openingQuantity: inventoryBalances.openingQuantity,
    })
    .from(inventoryBalances)
    .where(and(
      inArray(inventoryBalances.materialId, materialIds),
      ...balanceWarehouseFilters,
      ...balancePartyFilters,
    ));
  const [material] = await db
    .select({
      code: materials.code,
      name: materials.name,
      description: materials.description,
      unit: materials.unit,
      minimumStock: materials.minimumStock,
    })
    .from(materials)
    .where(eq(materials.id, input.materialId))
    .limit(1);
  if (!material) throw new Error("لم يُعثر على المادة المحددة.");
  const movementFields = {
    memoNumber: memos.memoNumber,
    sourceMemoNumber: memos.sourceMemoNumber,
    folderNumber: memos.folderNumber,
    memoDate: memos.memoDate,
    occurredAt: stockMovements.occurredAt,
    movementType: stockMovements.movementType,
    quantityIn: stockMovements.quantityIn,
    quantityOut: stockMovements.quantityOut,
    partyName: parties.name,
    // ملاحظات البطاقة تخص بند المادة في المذكرة، لا ملاحظات رأس المذكرة أو تصنيفها.
    // للبيانات القديمة التي لا تحمل memoItemId نبحث عن بند المذكرة نفسها.
    notes: sql<string | null>`COALESCE(
      NULLIF(${memoItems.notes}, ''),
      NULLIF((
        SELECT fallbackItem.notes
        FROM memoItems AS fallbackItem
        WHERE fallbackItem.memoId = ${stockMovements.memoId}
          AND fallbackItem.materialId = ${stockMovements.materialId}
          AND ${stockMovements.memoItemId} IS NULL
          AND fallbackItem.notes IS NOT NULL
          AND TRIM(fallbackItem.notes) <> ''
        ORDER BY
          CASE
            WHEN fallbackItem.quantity = CASE
              WHEN ${stockMovements.quantityIn} > 0 THEN ${stockMovements.quantityIn}
              ELSE ${stockMovements.quantityOut}
            END
            THEN 0
            ELSE 1
          END,
          fallbackItem.id
        LIMIT 1
      ), '')
    )`,
  };
  const movementBase = [
    inArray(stockMovements.materialId, materialIds),
    ...movementWarehouseFilters,
  ];
  const scopedMovements = await db
    .select(movementFields)
    .from(stockMovements)
    .leftJoin(memos, eq(stockMovements.memoId, memos.id))
    .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
    .leftJoin(parties, eq(stockMovements.partyId, parties.id))
    .where(
      and(...movementBase, ...movementPartyFilters)
    )
    .orderBy(stockMovements.occurredAt, stockMovements.id);
  // بعض الأرصدة التاريخية لا تحمل الجهة نفسها الموجودة على حركة المذكرة؛ لا نترك بطاقة المادة فارغة عند وجود حركات صحيحة للمادة والمستودع.
  const movements =
    scopedMovements.length > 0
      ? scopedMovements
      : await db
        .select(movementFields)
        .from(stockMovements)
        .leftJoin(memos, eq(stockMovements.memoId, memos.id))
        .leftJoin(memoItems, eq(stockMovements.memoItemId, memoItems.id))
        .leftJoin(parties, eq(stockMovements.partyId, parties.id))
        .where(and(...movementBase))
        .orderBy(stockMovements.occurredAt, stockMovements.id);
  return {
    cardNumber: hasLocationScope ? (balances[0]?.id ?? null) : null,
    openingQuantity: String(
      balances.reduce(
        (total, balance) => total + Number(balance.openingQuantity ?? 0),
        0
      )
    ),
    ...material,
    movements,
  };
}

export const dbSql = sql;

export async function deleteMemo(
  id: number,
  deletedBy: number,
  actorRole?: string
) {
  const db = await getDb();
  if (!db) throw new Error("قاعدة البيانات غير متاحة حاليًا.");
  return db.transaction(async tx => {
    const [memo] = await tx
      .select({
        id: memos.id,
        status: memos.status,
        createdBy: memos.createdBy,
        memoNumber: memos.memoNumber,
      })
      .from(memos)
      .where(eq(memos.id, id))
      .limit(1);
    if (!memo) throw new Error("المذكرة غير موجودة.");
    // الأدمن يحذف أي مذكرة مهما كانت حالتها (مع عكس حركات المخزون وتسجيل
    // العملية في سجل الحركات). باقي الأدوار: المسودات فقط.
    if (memo.status !== "draft" && actorRole !== "admin")
      throw new Error(
        "لا يمكن حذف مذكرة مرحّلة أو معتمدة إلا بحساب مدير؛ الحذف لغير المدير متاح للمسودات فقط حفاظًا على سلامة الرصيد والسجل التاريخي."
      );
    const movements = await tx
      .select()
      .from(stockMovements)
      .where(eq(stockMovements.memoId, id))
      .for("update");
    for (const movement of movements) {
      const [balance] = await tx
        .select()
        .from(inventoryBalances)
        .where(
          and(
            eq(inventoryBalances.materialId, movement.materialId),
            eq(inventoryBalances.warehouseId, movement.warehouseId),
            movement.partyId === null
              ? sql`${inventoryBalances.partyId} IS NULL`
              : eq(inventoryBalances.partyId, movement.partyId)
          )
        )
        .limit(1)
        .for("update");
      if (balance) {
        await tx
          .update(inventoryBalances)
          .set({
            onHandQuantity: sql`${inventoryBalances.onHandQuantity} - ${movement.quantityIn} + ${movement.quantityOut}`,
          })
          .where(eq(inventoryBalances.id, balance.id));
      }
    }
    await tx.delete(stockMovements).where(eq(stockMovements.memoId, id));
    await tx.delete(memoItems).where(eq(memoItems.memoId, id));
    await tx
      .delete(memoReconciliations)
      .where(eq(memoReconciliations.memoId, id));
    await tx.delete(memos).where(eq(memos.id, id));
    await tx.insert(adminAuditLogs).values({
      actorId: deletedBy,
      action: "memo_deleted",
      entityType: "memo",
      entityId: id,
      entityLabel: memo.memoNumber,
      details: `حذف مذكرة بحالة ${memo.status} نهائيًا مع عكس ${movements.length} حركة مخزون على الأرصدة${actorRole === "admin" && memo.status !== "draft" ? " (حذف مدير لمذكرة مرحّلة)" : ""}.`,
    });
    return { success: true as const, deletedBy };
  });
}

export async function listCoordinationIncoming(warehouseIds?: number[] | null) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({
      id: memos.id,
      memoNumber: memos.memoNumber,
      memoDate: memos.memoDate,
      status: memos.status,
      warehouseId: memos.warehouseId,
      warehouseName: warehouses.name,
      relatedMemoId: memos.relatedMemoId,
      notes: memos.notes,
    })
    .from(memos)
    .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
    .where(
      and(
        eq(memos.type, "inbound"),
        eq(warehouses.name, "مستودع المنسقات"),
        like(memos.notes, "إدخال تلقائي للمواد القديمة%")
      )
    )
    .orderBy(desc(memos.memoDate), desc(memos.id));
  if (!rows.length) return [];

  const sourceIds = rows
    .map(row => row.relatedMemoId)
    .filter((id): id is number => id !== null && id > 0);
  const sources = sourceIds.length
    ? await db
      .select({
        id: memos.id,
        memoNumber: memos.memoNumber,
        warehouseId: memos.warehouseId,
        warehouseName: warehouses.name,
      })
      .from(memos)
      .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
      .where(inArray(memos.id, sourceIds))
    : [];
  const sourceById = new Map(sources.map(row => [row.id, row]));

  return rows
    .filter(row => {
      const source = row.relatedMemoId
        ? sourceById.get(row.relatedMemoId)
        : undefined;
      return (
        source !== undefined &&
        (warehouseIds == null || warehouseIds.includes(source.warehouseId))
      );
    })
    .map(row => ({
      ...row,
      source: row.relatedMemoId
        ? sourceById.get(row.relatedMemoId) ?? null
        : null,
    }));
}

export async function listFinanceReconciliationSummary(warehouseIds?: number[] | null) {
  const db = await getDb();
  if (!db) return [];
  if (Array.isArray(warehouseIds) && warehouseIds.length === 0) return [];
  const conditions = warehouseIds != null
    ? [inArray(memos.warehouseId, warehouseIds)]
    : [];
  const rows = await db
    .select({
      reconciliationId: memoReconciliations.id,
      status: memoReconciliations.status,
      differenceAmount: memoReconciliations.differenceAmount,
      matchedAt: memoReconciliations.matchedAt,
      memoId: memos.id,
      memoNumber: memos.memoNumber,
      sourceMemoNumber: memos.sourceMemoNumber,
      memoDate: memos.memoDate,
      memoType: memos.type,
      memoNotes: memos.notes,
      memoFinancialNumber: memos.referenceNumber,
      memoStatus: memos.status,
      invoiceNumber: memos.invoiceNumber,
      warehouseId: memos.warehouseId,
      warehouseName: warehouses.name,
      financialEntryId: financialEntries.id,
      entryNumber: financialEntries.entryNumber,
      disbursementNumber: financialEntries.disbursementNumber,
      receiptMemoNumber: financialEntries.receiptMemoNumber,
      financialAmount: financialEntries.amount,
    })
    .from(memoReconciliations)
    .innerJoin(memos, eq(memoReconciliations.memoId, memos.id))
    .innerJoin(warehouses, eq(memos.warehouseId, warehouses.id))
    .leftJoin(financialEntries, eq(memoReconciliations.financialEntryId, financialEntries.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(memoReconciliations.matchedAt), desc(memoReconciliations.id));
  return rows
    .filter(row => {
      if (row.memoStatus === "cancelled" || !row.memoFinancialNumber?.trim()) return false;
      const classification = legacyMemoClassification(row.memoType, row.memoNotes);
      return classification === "purchase" || classification === "transfer";
    })
    .map(({ memoType, memoNotes, memoFinancialNumber, memoStatus, ...row }) => row);
}

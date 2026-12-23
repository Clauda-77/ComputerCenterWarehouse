// // // // import { TRPCError } from "@trpc/server";
// // // // import { COOKIE_NAME } from "@shared/const";
// // // // import { canEditMemo } from "@shared/memoEditWindow";
// // // // import { z } from "zod";
// // // // import { userRoles, WarehouseRole } from "../drizzle/schema";
// // // // import * as warehouseDb from "./db";
// // // // import {
// // // //   commitCumulativeImport,
// // // //   commitLinkedMemoImport,
// // // // } from "./cumulativeImport";
// // // // import {
// // // //   importCategories,
// // // //   validateMemoWorkbooks,
// // // //   validateWorkbook,
// // // // } from "./importValidator";
// // // // import {
// // // //   commitFinancialWorkbook,
// // // //   validateFinancialWorkbook,
// // // // } from "./financialImport";
// // // // import { getSessionCookieOptions } from "./_core/cookies";
// // // // import { ENV } from "./_core/env";
// // // // import { sdk } from "./_core/sdk";
// // // // import {
// // // //   clearLocalLoginFailures,
// // // //   isValidUsername,
// // // //   isLocalLoginBlocked,
// // // //   normalizeUsername,
// // // //   recordLocalLoginFailure,
// // // //   verifyLocalPassword,
// // // // } from "./localAuth";
// // // // import { systemRouter } from "./_core/systemRouter";
// // // // import { getAlerts } from "./alerts";
// // // // import { getLastBackupAt, isBackupOverdue } from "./backup";
// // // // import { commitSqlImport, previewSqlImport } from "./sqlImport";
// // // // import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

// // // // const withRoles = (...roles: WarehouseRole[]) =>
// // // //   protectedProcedure.use(({ ctx, next }) => {
// // // //     const currentRole = String(ctx.user?.role ?? "").trim().toLowerCase();
// // // //     const allowedRoles = roles.map(role => String(role).trim().toLowerCase());
// // // //     // المدير يمتلك كل صلاحيات النظام، حتى لو أضيف إجراء جديد إلى دور محدد لاحقاً.
// // // //     if (!ctx.user || (currentRole !== "admin" && !allowedRoles.includes(currentRole))) {
// // // //       throw new TRPCError({
// // // //         code: "FORBIDDEN",
// // // //         message: "لا تملك الصلاحية المطلوبة لتنفيذ هذه العملية.",
// // // //       });
// // // //     }
// // // //     return next();
// // // //   });

// // // // export const warehouseKeeperProcedure = withRoles("warehouse_keeper", "reviewer", "admin");
// // // // export const dataEntryProcedure = withRoles(
// // // //   "data_entry",
// // // //   "warehouse_keeper",
// // // //   "admin"
// // // // );
// // // // export const reviewerProcedure = withRoles("reviewer", "admin");
// // // // export const administratorProcedure = withRoles("admin");

// // // // // توحيد فحص دور المدير في كل المسارات، خصوصاً بعد بقاء جلسة قديمة في المتصفح.
// // // // const isAdminUser = (user: { role: WarehouseRole }) =>
// // // //   String(user.role).trim().toLowerCase() === "admin";

// // // // async function assertWarehouseAccess(user: { id: number; role: WarehouseRole }, warehouseId: number) {
// // // //   if (isAdminUser(user)) return;
// // // //   const assigned = await warehouseDb.listUserWarehouses(user.id);
// // // //   if (!assigned.some(warehouse => warehouse.id === warehouseId)) {
// // // //     throw new TRPCError({
// // // //       code: "FORBIDDEN",
// // // //       message: "لا تملك صلاحية الوصول إلى هذا المستودع.",
// // // //     });
// // // //   }
// // // // }

// // // // async function getAccessibleWarehouseIds(user: any): Promise<number[] | null> {
// // // //   if (isAdminUser(user)) return null;
// // // //   const assigned = await warehouseDb.listUserWarehouses(user.id);
// // // //   return assigned.map(warehouse => warehouse.id);
// // // // }

// // // // // معاينة التطوير تعرض بيانات حقيقية بلا تسجيل دخول، لذلك تقتصر على
// // // // // الاتصال المحلي (loopback) في غير بيئة الإنتاج، أو تفعيل صريح بالبيئة.
// // // // function assertPreviewAllowed(ctx: { req: any }) {
// // // //   if (process.env.NODE_ENV === "production")
// // // //     throw new TRPCError({ code: "FORBIDDEN" });
// // // //   if (process.env.ALLOW_DEV_PREVIEW === "true") return;
// // // //   const ip = String(
// // // //     ctx.req?.ip || ctx.req?.socket?.remoteAddress || ""
// // // //   ).replace(/^::ffff:/, "");
// // // //   if (!["127.0.0.1", "::1", "localhost"].includes(ip))
// // // //     throw new TRPCError({
// // // //       code: "FORBIDDEN",
// // // //       message:
// // // //         "معاينة التطوير متاحة من الجهاز المحلي فقط. فعّل ALLOW_DEV_PREVIEW=true صراحة إذا كنت تعرف ما تفعل.",
// // // //     });
// // // // }

// // // // export const appRouter = router({
// // // //   system: systemRouter,
// // // //   auth: router({
// // // //     me: publicProcedure.query(opts => opts.ctx.user),
// // // //     assignedWarehouses: protectedProcedure.query(({ ctx }) =>
// // // //       warehouseDb.listUserWarehouses(ctx.user.id)
// // // //     ),
// // // //     loginWarehouses: publicProcedure.query(async () => {
// // // //       const warehouses = await warehouseDb.listWarehouses("", 500);
// // // //       return warehouses.filter(warehouse => warehouse.isActive);
// // // //     }),
// // // //     logout: publicProcedure.mutation(({ ctx }) => {
// // // //       ctx.res.clearCookie(COOKIE_NAME, {
// // // //         ...getSessionCookieOptions(ctx.req),
// // // //         maxAge: -1,
// // // //       });
// // // //       return { success: true } as const;
// // // //     }),
// // // //     passwordLogin: publicProcedure
// // // //       .input(
// // // //         z.object({
// // // //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// // // //           password: z.string().min(1).max(128),
// // // //           warehouseId: z.number().int().positive(),
// // // //         })
// // // //       )
// // // //       .mutation(async ({ ctx, input }) => {
// // // //         const username = normalizeUsername(input.username);
// // // //         const clientIp = ctx.req.ip || ctx.req.socket.remoteAddress || "unknown";
// // // //         const rateLimitKey = `${clientIp}:${username}`;
// // // //         if (isLocalLoginBlocked(rateLimitKey))
// // // //           throw new TRPCError({
// // // //             code: "TOO_MANY_REQUESTS",
// // // //             message: "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا.",
// // // //           });

// // // //         const credential = await warehouseDb.getUserCredentialByUsername(username);
// // // //         const validPassword = await verifyLocalPassword(
// // // //           input.password,
// // // //           credential?.passwordHash
// // // //         );
// // // //         if (!credential || !validPassword) {
// // // //           const blocked = recordLocalLoginFailure(rateLimitKey);
// // // //           throw new TRPCError({
// // // //             code: blocked ? "TOO_MANY_REQUESTS" : "UNAUTHORIZED",
// // // //             message: blocked
// // // //               ? "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا."
// // // //               : "اسم المستخدم أو كلمة المرور غير صحيحة.",
// // // //           });
// // // //         }

// // // //         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
// // // //         if (!warehouse || !warehouse.isActive)
// // // //           throw new TRPCError({
// // // //             code: "BAD_REQUEST",
// // // //             message: "المستودع المحدد غير موجود أو غير نشط.",
// // // //           });
// // // //         const assignedWarehouses = await warehouseDb.listUserWarehouses(credential.id);
// // // //         if (
// // // //           credential.role !== "admin" &&
// // // //           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
// // // //         )
// // // //           throw new TRPCError({
// // // //             code: "FORBIDDEN",
// // // //             message: "لا يملك هذا الحساب صلاحية الدخول إلى المستودع المحدد.",
// // // //           });

// // // //         clearLocalLoginFailures(rateLimitKey);
// // // //         const sessionToken = await sdk.createSessionToken(credential.openId, {
// // // //           name: credential.name ?? credential.username ?? `Local user ${credential.id}`,
// // // //           warehouseId: warehouse.id,
// // // //           warehouseName: warehouse.name,
// // // //           authVersion: credential.authVersion,
// // // //         });
// // // //         ctx.res.cookie(
// // // //           COOKIE_NAME,
// // // //           sessionToken,
// // // //           getSessionCookieOptions(ctx.req)
// // // //         );
// // // //         await warehouseDb.touchUserLastSignedIn(credential.openId);
// // // //         return {
// // // //           success: true as const,
// // // //           user: {
// // // //             id: credential.id,
// // // //             name: credential.name,
// // // //             role: credential.role,
// // // //             warehouseId: warehouse.id,
// // // //             warehouseName: warehouse.name,
// // // //           },
// // // //         };
// // // //       }),
// // // //     localLogin: publicProcedure
// // // //       .input(
// // // //         z.object({
// // // //           userId: z.number().int().positive(),
// // // //           password: z.string().min(1).max(256),
// // // //           warehouseId: z.number().int().positive(),
// // // //         })
// // // //       )
// // // //       .mutation(async ({ ctx, input }) => {
// // // //         if (!ENV.localDevLoginEnabled)
// // // //           throw new TRPCError({
// // // //             code: "FORBIDDEN",
// // // //             message:
// // // //               "الدخول المحلي غير مفعّل. شغّل المشروع عبر pnpm dev وأضف LOCAL_DEV_LOGIN_ENABLED=true إلى ملف .env.",
// // // //           });
// // // //         if (
// // // //           !ENV.localDevLoginPassword ||
// // // //           input.password !== ENV.localDevLoginPassword
// // // //         )
// // // //           throw new TRPCError({
// // // //             code: "UNAUTHORIZED",
// // // //             message: "كلمة مرور الدخول المحلي غير صحيحة.",
// // // //           });
// // // //         const user = await warehouseDb.getUserById(input.userId);
// // // //         if (!user)
// // // //           throw new TRPCError({
// // // //             code: "NOT_FOUND",
// // // //             message: `لم يُعثر على المستخدم المحلي رقم ${input.userId} في قاعدة البيانات.`,
// // // //           });
// // // //         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
// // // //         if (!warehouse || !warehouse.isActive)
// // // //           throw new TRPCError({
// // // //             code: "BAD_REQUEST",
// // // //             message: "المستودع المحدد غير موجود أو غير نشط.",
// // // //           });
// // // //         const assignedWarehouses = await warehouseDb.listUserWarehouses(user.id);
// // // //         if (
// // // //           !isAdminUser(user) &&
// // // //           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
// // // //         )
// // // //           throw new TRPCError({
// // // //             code: "FORBIDDEN",
// // // //             message:
// // // //               "هذا المستخدم غير مسند إلى المستودع المحدد. اطلب من المدير إسناده أولاً.",
// // // //           });
// // // //         const sessionToken = await sdk.createSessionToken(user.openId, {
// // // //           name: user.name ?? `Local user ${user.id}`,
// // // //           warehouseId: warehouse.id,
// // // //           warehouseName: warehouse.name,
// // // //           authVersion: user.authVersion,
// // // //         });
// // // //         ctx.res.cookie(
// // // //           COOKIE_NAME,
// // // //           sessionToken,
// // // //           getSessionCookieOptions(ctx.req)
// // // //         );
// // // //         return {
// // // //           success: true,
// // // //           user: {
// // // //             id: user.id,
// // // //             name: user.name,
// // // //             role: user.role,
// // // //             warehouseId: warehouse.id,
// // // //             warehouseName: warehouse.name,
// // // //           },
// // // //         } as const;
// // // //       }),
// // // //   }),
// // // //   users: router({
// // // //     list: administratorProcedure.query(() => warehouseDb.listUsers()),
// // // //     previewList: publicProcedure.query(({ ctx }) => {
// // // //       assertPreviewAllowed(ctx);
// // // //       return warehouseDb.listUsers();
// // // //     }),
// // // //     updateAccess: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           id: z.number().int().nonnegative(),
// // // //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// // // //           password: z.preprocess(
// // // //             value => (value === "" ? undefined : value),
// // // //             z.string().min(12).max(128).optional()
// // // //           ),
// // // //           role: z.enum(userRoles),
// // // //           warehouseIds: z.array(z.number().int().positive()).max(500),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.updateUserAccess({ ...input, actorId: ctx.user.id })
// // // //       ),
// // // //     create: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           name: z.string().trim().min(2).max(160),
// // // //           email: z.string().trim().email().optional().or(z.literal("")),
// // // //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// // // //           password: z.string().min(12).max(128),
// // // //           role: z.enum(userRoles),
// // // //           warehouseIds: z.array(z.number().int().positive()).max(500),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.createLocalUser({ ...input, actorId: ctx.user.id })
// // // //       ),
// // // //   }),
// // // //   adminAudit: router({
// // // //     list: administratorProcedure
// // // //       .input(
// // // //         z
// // // //           .object({ limit: z.number().int().min(1).max(500).optional() })
// // // //           .optional()
// // // //       )
// // // //       .query(({ input }) => warehouseDb.listAdminAuditLogs(input?.limit)),
// // // //     previewList: publicProcedure
// // // //       .input(
// // // //         z
// // // //           .object({ limit: z.number().int().min(1).max(500).optional() })
// // // //           .optional()
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listAdminAuditLogs(input?.limit);
// // // //       }),
// // // //   }),
// // // //   warehouse: router({
// // // //     dashboard: protectedProcedure.query(async ({ ctx }) =>
// // // //       warehouseDb.getWarehouseDashboard(
// // // //         await getAccessibleWarehouseIds(ctx.user)
// // // //       )
// // // //     ),
// // // //     previewDashboard: publicProcedure.query(({ ctx }) => {
// // // //       assertPreviewAllowed(ctx);
// // // //       return warehouseDb.getWarehouseDashboard();
// // // //     }),
// // // //     importStatus: administratorProcedure.query(() => ({ permitted: true })),
// // // //     memoReviewAccess: reviewerProcedure.query(() => ({ permitted: true })),
// // // //     memoEntryAccess: dataEntryProcedure.query(() => ({ permitted: true })),
// // // //     stockAccess: warehouseKeeperProcedure.query(() => ({ permitted: true })),
// // // //     alerts: protectedProcedure.query(async ({ ctx }) =>
// // // //       getAlerts(await getAccessibleWarehouseIds(ctx.user))
// // // //     ),
// // // //     backupStatus: administratorProcedure.query(async () => {
// // // //       const db = await warehouseDb.getDb();
// // // //       const lastBackupAt = await getLastBackupAt(db);
// // // //       return { lastBackupAt, overdue: isBackupOverdue(lastBackupAt) };
// // // //     }),
// // // //   }),
// // // //   entities: router({
// // // //     overview: protectedProcedure.query(async ({ ctx }) => {
// // // //       const overview = await warehouseDb.getEntitiesOverview();
// // // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //       return allowed === null
// // // //         ? overview
// // // //         : {
// // // //             ...overview,
// // // //             warehouses: overview.warehouses.filter(row =>
// // // //               allowed.includes(row.id)
// // // //             ),
// // // //           };
// // // //     }),
// // // //     previewOverview: publicProcedure.query(({ ctx }) => {
// // // //       assertPreviewAllowed(ctx);
// // // //       return warehouseDb.getEntitiesOverview();
// // // //     }),
// // // //     listWarehouses: protectedProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             search: z.string().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(500).optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(async ({ ctx, input }) => {
// // // //         const rows = await warehouseDb.listWarehouses(input?.search, input?.limit);
// // // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.id));
// // // //       }),
// // // //     previewListWarehouses: publicProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             search: z.string().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(500).optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listWarehouses(input?.search, input?.limit);
// // // //       }),
// // // //     listParties: protectedProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             search: z.string().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(5000).optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ input }) =>
// // // //         warehouseDb.listParties(input?.search, input?.limit ?? 5000)
// // // //       ),
// // // //     previewListParties: publicProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             search: z.string().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(5000).optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listParties(input?.search, input?.limit ?? 5000);
// // // //       }),
// // // //     createWarehouse: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           code: z.string().trim().min(1).max(64),
// // // //           name: z.string().trim().min(1).max(255),
// // // //           // kind: z.enum(["central", "branch", "storage"]),
// // // //           kind: z.enum(["central", "branch", "storage"]).nullable(),
// // // //           notes: z.string().trim().max(5000).optional(),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.createWarehouse(input, ctx.user.id)
// // // //       ),
// // // //     updateWarehouse: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           id: z.number().int().positive(),
// // // //           code: z.string().trim().min(1).max(64),
// // // //           name: z.string().trim().min(1).max(255),
// // // //           // kind: z.enum(["central", "branch", "storage"]),
// // // //           kind: z.enum(["central", "branch", "storage"]).nullable(),
// // // //           notes: z.string().trim().max(5000).optional(),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.updateWarehouse(input.id, input, ctx.user.id)
// // // //       ),
// // // //     deactivateWarehouse: administratorProcedure
// // // //       .input(z.object({ id: z.number().int().positive() }))
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.deactivateWarehouse(input.id, ctx.user.id)
// // // //       ),
// // // //     deleteWarehouse: administratorProcedure
// // // //       .input(z.object({ id: z.number().int().positive() }))
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.deleteWarehouse(input.id, ctx.user.id)
// // // //       ),
// // // //     createParty: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           legacyNumber: z.string().trim().max(64).optional(),
// // // //           name: z.string().trim().min(1).max(255),
// // // //           type: z.enum(["supplier", "recipient", "both", "internal"]),
// // // //           phone: z.string().trim().max(64).optional(),
// // // //           address: z.string().trim().max(5000).optional(),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.createParty(input, ctx.user.id)
// // // //       ),
// // // //     updateParty: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           id: z.number().int().positive(),
// // // //           legacyNumber: z.string().trim().max(64).optional(),
// // // //           name: z.string().trim().min(1).max(255),
// // // //           type: z.enum(["supplier", "recipient", "both", "internal"]),
// // // //           phone: z.string().trim().max(64).optional(),
// // // //           address: z.string().trim().max(5000).optional(),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.updateParty(input.id, input, ctx.user.id)
// // // //       ),
// // // //     deactivateParty: administratorProcedure
// // // //       .input(z.object({ id: z.number().int().positive() }))
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.deactivateParty(input.id, ctx.user.id)
// // // //       ),
// // // //     listColleges: protectedProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             search: z.string().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(500).optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ input }) =>
// // // //         warehouseDb.listColleges(input?.search, input?.limit)
// // // //       ),
// // // //     previewListColleges: publicProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             search: z.string().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(500).optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listColleges(input?.search, input?.limit);
// // // //       }),
// // // //     createCollege: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           code: z.string().trim().max(64).optional(),
// // // //           name: z.string().trim().min(1).max(255),
// // // //           notes: z.string().trim().max(5000).optional(),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.createCollege(input, ctx.user.id)
// // // //       ),
// // // //     updateCollege: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           id: z.number().int().positive(),
// // // //           code: z.string().trim().max(64).optional(),
// // // //           name: z.string().trim().min(1).max(255),
// // // //           notes: z.string().trim().max(5000).optional(),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.updateCollege(input.id, input, ctx.user.id)
// // // //       ),
// // // //     deactivateCollege: administratorProcedure
// // // //       .input(z.object({ id: z.number().int().positive() }))
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.deactivateCollege(input.id, ctx.user.id)
// // // //       ),
// // // //   }),
// // // //   memos: router({
// // // //     list: protectedProcedure
// // // //       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
// // // //       .query(async ({ ctx, input }) => {
// // // //         const rows = await warehouseDb.listMemos(input.type);
// // // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// // // //       }),
// // // //     previewList: publicProcedure
// // // //       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listMemos(input.type);
// // // //       }),
// // // //     nextSerialNumber: protectedProcedure
// // // //       .input(
// // // //         z.object({
// // // //           type: z.enum(["inbound", "outbound"]),
// // // //           classification: z.enum([
// // // //             "purchase",
// // // //             "adjustment",
// // // //             "transfer",
// // // //             "return",
// // // //           ]),
// // // //           folderNumber: z.string().trim().max(64).optional(),
// // // //         })
// // // //       )
// // // //       .query(({ input }) =>
// // // //         warehouseDb.getNextMemoSerialNumber(
// // // //           input.type,
// // // //           input.classification,
// // // //           input.folderNumber
// // // //         )
// // // //       ),
// // // //     previewNextSerialNumber: publicProcedure
// // // //       .input(
// // // //         z.object({
// // // //           type: z.enum(["inbound", "outbound"]),
// // // //           classification: z.enum([
// // // //             "purchase",
// // // //             "adjustment",
// // // //             "transfer",
// // // //             "return",
// // // //           ]),
// // // //           folderNumber: z.string().trim().max(64).optional(),
// // // //         })
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.getNextMemoSerialNumber(
// // // //           input.type,
// // // //           input.classification,
// // // //           input.folderNumber
// // // //         );
// // // //       }),
// // // //     nextMemoId: protectedProcedure.query(() => warehouseDb.getNextMemoId()),
// // // //     previewNextMemoId: publicProcedure.query(({ ctx }) => {
// // // //       assertPreviewAllowed(ctx);
// // // //       return warehouseDb.getNextMemoId();
// // // //     }),
// // // //     create: dataEntryProcedure
// // // //       .input(
// // // //         z.object({
// // // //           type: z.enum(["inbound", "outbound"]),
// // // //           classification: z.enum([
// // // //             "purchase",
// // // //             "adjustment",
// // // //             "transfer",
// // // //             "return",
// // // //           ]),
// // // //           memoNumber: z.string().trim().min(1).max(64),
// // // //           warehouseId: z.number().int().positive(),
// // // //           partyId: z.number().int().positive().optional(),
// // // //           folderNumber: z.string().trim().max(64).optional(),
// // // //           orderNumber: z.string().trim().max(128).optional(),
// // // //           orderDate: z.date().optional(),
// // // //           invoiceNumber: z.string().trim().max(128).optional(),
// // // //           invoiceDate: z.date().optional(),
// // // //           referenceNumber: z.string().trim().max(128).optional(),
// // // //           memoDate: z.date(),
// // // //           notes: z.string().trim().max(5000).optional(),
// // // //           items: z
// // // //             .array(
// // // //               z.object({
// // // //                 materialId: z.number().int().positive(),
// // // //                 quantity: z.number().positive(),
// // // //                 unitPrice: z.number().min(0).optional(),
// // // //                 notes: z.string().trim().max(2000).optional(),
// // // //               })
// // // //             )
// // // //             .min(1),
// // // //         })
// // // //       )
// // // //       .mutation(async ({ ctx, input }) => {
// // // //         let warehouseId = input.warehouseId;
// // // //         if (ctx.user.role !== "admin") {
// // // //           const assigned = await warehouseDb.listUserWarehouses(ctx.user.id);
// // // //           const sessionWarehouseId = (ctx.user as { warehouseId?: number | null }).warehouseId;
// // // //           const assignedWarehouseId =
// // // //             sessionWarehouseId && assigned.some(row => row.id === sessionWarehouseId)
// // // //               ? sessionWarehouseId
// // // //               : assigned.length === 1
// // // //                 ? assigned[0].id
// // // //                 : null;
// // // //           if (!assignedWarehouseId) {
// // // //             throw new TRPCError({
// // // //               code: "FORBIDDEN",
// // // //               message: "لا يوجد مستودع واحد مسند إلى حسابك. اطلب من المدير إسناد المستودع.",
// // // //             });
// // // //           }
// // // //           if (input.warehouseId !== assignedWarehouseId) {
// // // //             throw new TRPCError({
// // // //               code: "FORBIDDEN",
// // // //               message: "لا يمكنك إنشاء مذكرة على مستودع غير مستودعك المسند.",
// // // //             });
// // // //           }
// // // //           warehouseId = assignedWarehouseId;
// // // //         }
// // // //         await assertWarehouseAccess(ctx.user, warehouseId);
// // // //         return warehouseDb.createMemo({
// // // //           ...input,
// // // //           warehouseId,
// // // //           createdBy: ctx.user.id,
// // // //         });
// // // //       }),
// // // //     details: protectedProcedure
// // // //       .input(z.object({ id: z.number().int().nonnegative() }))
// // // //       .query(async ({ ctx, input }) => {
// // // //         const memo = await warehouseDb.getMemoDetails(input.id);
// // // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // // //         return memo;
// // // //       }),
// // // //     detailsByNumber: protectedProcedure
// // // //       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
// // // //       .query(async ({ ctx, input }) => {
// // // //         const memo = await warehouseDb.getMemoDetailsByNumber(input.memoNumber);
// // // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // // //         return memo;
// // // //       }),
// // // //     update: dataEntryProcedure
// // // //       .input(
// // // //         z.object({
// // // //           id: z.number().int().nonnegative(),
// // // //           classification: z.enum([
// // // //             "purchase",
// // // //             "adjustment",
// // // //             "transfer",
// // // //             "return",
// // // //           ]),
// // // //           memoNumber: z.string().trim().min(1).max(64),
// // // //           warehouseId: z.number().int().positive(),
// // // //           partyId: z.number().int().positive().optional(),
// // // //           folderNumber: z.string().trim().max(64).optional(),
// // // //           orderNumber: z.string().trim().max(128).optional(),
// // // //           orderDate: z.date().optional(),
// // // //           invoiceNumber: z.string().trim().max(128).optional(),
// // // //           invoiceDate: z.date().optional(),
// // // //           referenceNumber: z.string().trim().max(128).optional(),
// // // //           memoDate: z.date(),
// // // //           notes: z.string().trim().max(5000).optional(),
// // // //           items: z
// // // //             .array(
// // // //               z.object({
// // // //                 materialId: z.number().int().positive(),
// // // //                 quantity: z.number().positive(),
// // // //                 unitPrice: z.number().min(0).optional(),
// // // //                 notes: z.string().trim().max(2000).optional(),
// // // //               })
// // // //             )
// // // //             .min(1),
// // // //         })
// // // //       )
// // // //       .mutation(async ({ ctx, input }) => {
// // // //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// // // //         const existing = await warehouseDb.getMemoDetails(input.id);
// // // //         await assertWarehouseAccess(ctx.user, existing.warehouseId);
// // // //         // أمين السر (warehouse_keeper): شهر تقويمي واحد من إنشاء المذكرة فقط.
// // // //         // admin وdata_entry بلا حدّ؛ reviewer وuser ممنوعان أصلًا من هذا الإجراء.
// // // //         if (!canEditMemo(ctx.user.role, existing.createdAt)) {
// // // //           throw new TRPCError({
// // // //             code: "FORBIDDEN",
// // // //             message:
// // // //               "انتهت مهلة تعديل هذه المذكرة لأمين السر (شهر واحد من تاريخ إنشائها). يمكن للإدارة أو إدخال البيانات إجراء التعديل.",
// // // //           });
// // // //         }
// // // //         return warehouseDb.updateMemo({ ...input, updatedBy: ctx.user.id });
// // // //       }),
// // // //     previewDetails: publicProcedure
// // // //       .input(z.object({ id: z.number().int().nonnegative() }))
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.getMemoDetails(input.id);
// // // //       }),
// // // //     previewDetailsByNumber: publicProcedure
// // // //       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.getMemoDetailsByNumber(input.memoNumber);
// // // //       }),
// // // //     cancel: administratorProcedure
// // // //       .input(z.object({ id: z.number().int().positive() }))
// // // //       .mutation(async ({ ctx, input }) => {
// // // //         const memo = await warehouseDb.getMemoDetails(input.id);
// // // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // // //         return warehouseDb.cancelMemo(input.id, ctx.user.id);
// // // //       }),
// // // //     approve: reviewerProcedure
// // // //       .input(z.object({ id: z.number().int().nonnegative() }))
// // // //       .mutation(() => {
// // // //         throw new TRPCError({
// // // //           code: "BAD_REQUEST",
// // // //           message: "لم يعد هناك اعتماد منفصل؛ يتم التحقق وترحيل المخزون عند إنشاء المذكرة.",
// // // //         });
// // // //       }),
// // // //     delete: dataEntryProcedure
// // // //       .input(z.object({ id: z.number().int().positive() }))
// // // //       .mutation(async ({ ctx, input }) => {
// // // //         const memo = await warehouseDb.getMemoDetails(input.id);
// // // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // // //         return warehouseDb.deleteMemo(input.id, ctx.user.id, ctx.user.role);
// // // //       }),
// // // //   }),
// // // //   finance: router({
// // // //     entries: protectedProcedure.query(async ({ ctx }) => {
// // // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //       return warehouseDb.listFinancialEntries(allowed);
// // // //     }),
// // // //     reconciliationSummary: protectedProcedure.query(async ({ ctx }) => {
// // // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //       return warehouseDb.listFinanceReconciliationSummary(allowed);
// // // //     }),
// // // //     coordinationIncoming: protectedProcedure.query(async ({ ctx }) => {
// // // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //       return warehouseDb.listCoordinationIncoming(allowed);
// // // //     }),
// // // //     reconcileAll: reviewerProcedure.mutation(async ({ ctx }) => {
// // // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //       const memos = [
// // // //         ...(await warehouseDb.listMemos("inbound")),
// // // //         ...(await warehouseDb.listMemos("outbound")),
// // // //       ].filter(memo => memo.status !== "cancelled" && (allowed === null || allowed.includes(memo.warehouseId)));
// // // //       let matched = 0;
// // // //       let mismatch = 0;
// // // //       let notFound = 0;
// // // //       for (const memo of memos) {
// // // //         const result = await warehouseDb.reconcileMemo(memo.id, ctx.user.id);
// // // //         if (result.status === "matched") matched += 1;
// // // //         else if (result.status === "mismatch") mismatch += 1;
// // // //         else if (result.status === "not_found") notFound += 1;
// // // //       }
// // // //       return { total: memos.length, matched, mismatch, notFound };
// // // //     }),
// // // //     validateImport: administratorProcedure
// // // //       .input(z.object({
// // // //         base64: z.string().min(1).max(40_000_000),
// // // //         filename: z.string().trim().max(255).optional(),
// // // //       }))
// // // //       .mutation(({ input }) => validateFinancialWorkbook(input.base64, input.filename)),
// // // //     commitImport: administratorProcedure
// // // //       .input(z.object({
// // // //         base64: z.string().min(1).max(40_000_000),
// // // //         filename: z.string().trim().min(1).max(255),
// // // //       }))
// // // //       .mutation(({ ctx, input }) =>
// // // //         commitFinancialWorkbook({ ...input, createdBy: ctx.user.id })
// // // //       ),
// // // //     reconciliation: protectedProcedure
// // // //       .input(z.object({ memoId: z.number().int().nonnegative() }))
// // // //       .query(async ({ ctx, input }) => {
// // // //         const memo = await warehouseDb.getMemoDetails(input.memoId);
// // // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // // //         return warehouseDb.getMemoReconciliation(input.memoId);
// // // //       }),
// // // //     reconcile: reviewerProcedure
// // // //       .input(z.object({ memoId: z.number().int().nonnegative() }))
// // // //       .mutation(async ({ ctx, input }) => {
// // // //         const memo = await warehouseDb.getMemoDetails(input.memoId);
// // // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // // //         return warehouseDb.reconcileMemo(input.memoId, ctx.user.id);
// // // //       }),
// // // //   }),
// // // //   statistics: router({
// // // //     dashboard: warehouseKeeperProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             fromDate: z.date().optional(),
// // // //             toDate: z.date().optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(async ({ ctx, input }) =>
// // // //         warehouseDb.getWarehouseStatistics({
// // // //           ...(input ?? {}),
// // // //           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
// // // //         })
// // // //       ),
// // // //     previewDashboard: publicProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             fromDate: z.date().optional(),
// // // //             toDate: z.date().optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.getWarehouseStatistics(input ?? {});
// // // //       }),
// // // //     deliveredQuantity: warehouseKeeperProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             partyId: z.number().int().positive().optional(),
// // // //             materialId: z.number().int().positive().optional(),
// // // //             fromDate: z.date().optional(),
// // // //             toDate: z.date().optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(async ({ ctx, input }) =>
// // // //         warehouseDb.getDeliveredQuantityStatistics({
// // // //           ...(input ?? {}),
// // // //           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
// // // //         })
// // // //       ),
// // // //     previewDeliveredQuantity: publicProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             partyId: z.number().int().positive().optional(),
// // // //             materialId: z.number().int().positive().optional(),
// // // //             fromDate: z.date().optional(),
// // // //             toDate: z.date().optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.getDeliveredQuantityStatistics(input ?? {});
// // // //       }),
// // // //     materialWarehouseBalance: warehouseKeeperProcedure
// // // //       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
// // // //       .query(async ({ ctx, input }) => {
// // // //         if (input.warehouseId) await assertWarehouseAccess(ctx.user, input.warehouseId);
// // // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //         return warehouseDb.getMaterialWarehouseBalance({ ...input, allowedWarehouseIds: allowed });
// // // //       }),
// // // //     previewMaterialWarehouseBalance: publicProcedure
// // // //       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
// // // //       .query(async ({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.getMaterialWarehouseBalance(input);
// // // //       }),
// // // //     materialWarehouseCostEstimate: warehouseKeeperProcedure
// // // //       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
// // // //       .query(async ({ ctx, input }) => {
// // // //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// // // //         return warehouseDb.getMaterialWarehouseCostEstimate(input);
// // // //       }),
// // // //     previewMaterialWarehouseCostEstimate: publicProcedure
// // // //       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
// // // //       .query(async ({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.getMaterialWarehouseCostEstimate(input);
// // // //       }),
// // // //   }),
// // // //   reports: router({
// // // //     journalLines: protectedProcedure
// // // //       .input(
// // // //         z.object({
// // // //           type: z.enum(["inbound", "outbound"]),
// // // //           fromDate: z.date().optional(),
// // // //           toDate: z.date().optional(),
// // // //         })
// // // //       )
// // // //       .query(async ({ ctx, input }) => {
// // // //         const rows = await warehouseDb.listJournalLines(input);
// // // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// // // //       }),
// // // //     previewJournalLines: publicProcedure
// // // //       .input(
// // // //         z.object({
// // // //           type: z.enum(["inbound", "outbound"]),
// // // //           fromDate: z.date().optional(),
// // // //           toDate: z.date().optional(),
// // // //         })
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listJournalLines(input);
// // // //       }),
// // // //   }),
// // // //   inventory: router({
// // // //     listBalances: protectedProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             fromDate: z.date().optional(),
// // // //             toDate: z.date().optional(),
// // // //             search: z.string().trim().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(100).optional(),
// // // //             offset: z.number().int().min(0).optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(async ({ ctx, input }) => {
// // // //         const rows = await warehouseDb.listInventoryBalancePage(input);
// // // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //         return allowed === null ? rows : { ...rows, rows: rows.rows.filter(row => allowed.includes(row.warehouseId)) };
// // // //       }),
// // // //     previewBalances: publicProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             fromDate: z.date().optional(),
// // // //             toDate: z.date().optional(),
// // // //             search: z.string().trim().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(100).optional(),
// // // //             offset: z.number().int().min(0).optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listInventoryBalancePage(input);
// // // //       }),
// // // //     reportBalances: protectedProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             fromDate: z.date().optional(),
// // // //             toDate: z.date().optional(),
// // // //             search: z.string().trim().max(160).optional(),
// // // //             onlyMoved: z.boolean().optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(async ({ ctx, input }) => {
// // // //         const rows = await warehouseDb.listInventoryBalances(input);
// // // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // // //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// // // //       }),
// // // //     previewReportBalances: publicProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             fromDate: z.date().optional(),
// // // //             toDate: z.date().optional(),
// // // //             search: z.string().trim().max(160).optional(),
// // // //             onlyMoved: z.boolean().optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listInventoryBalances(input);
// // // //       }),
// // // //     materialCard: protectedProcedure
// // // //       .input(
// // // //         z.object({
// // // //           materialId: z.number().int().positive(),
// // // //           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
// // // //           warehouseId: z.number().int().positive().optional(),
// // // //           partyId: z.number().int().positive().nullable().optional(),
// // // //         })
// // // //       )
// // // //       .query(async ({ ctx, input }) => {
// // // //         const allowedWarehouseIds = await getAccessibleWarehouseIds(ctx.user);
// // // //         if (input.warehouseId !== undefined) {
// // // //           await assertWarehouseAccess(ctx.user, input.warehouseId);
// // // //           return warehouseDb.getMaterialCard({ ...input, warehouseIds: [input.warehouseId] });
// // // //         }
// // // //         if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
// // // //           throw new TRPCError({ code: "FORBIDDEN", message: "لا يوجد مستودع مسند إليك لعرض بطاقة المادة." });
// // // //         return warehouseDb.getMaterialCard({ ...input, warehouseIds: allowedWarehouseIds ?? undefined });
// // // //       }),
// // // //     previewMaterialCard: publicProcedure
// // // //       .input(
// // // //         z.object({
// // // //           materialId: z.number().int().positive(),
// // // //           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
// // // //           warehouseId: z.number().int().positive().optional(),
// // // //           partyId: z.number().int().positive().nullable().optional(),
// // // //         })
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.getMaterialCard(input);
// // // //       }),
// // // //   }),
// // // //   imports: router({
// // // //     validate: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           category: z.enum(importCategories),
// // // //           base64: z.string().min(1).max(40_000_000),
// // // //         })
// // // //       )
// // // //       .mutation(({ input }) => validateWorkbook(input.category, input.base64)),
// // // //     validateMemos: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           headerBase64: z.string().min(1).max(40_000_000),
// // // //           itemBase64: z.string().min(1).max(40_000_000),
// // // //         })
// // // //       )
// // // //       .mutation(({ input }) =>
// // // //         validateMemoWorkbooks(input.headerBase64, input.itemBase64)
// // // //       ),
// // // //     commit: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           category: z.enum(importCategories),
// // // //           base64: z.string().min(1).max(40_000_000),
// // // //           filename: z.string().trim().min(1).max(255),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         commitCumulativeImport({ ...input, createdBy: ctx.user.id })
// // // //       ),
// // // //     previewSql: administratorProcedure
// // // //       .input(z.object({ base64: z.string().min(1).max(40_000_000) }))
// // // //       .mutation(({ input }) => previewSqlImport(input.base64)),
// // // //     commitSql: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           base64: z.string().min(1).max(40_000_000),
// // // //           filename: z.string().trim().min(1).max(255),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         commitSqlImport({ ...input, createdBy: ctx.user.id })
// // // //       ),
// // // //     commitMemos: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           headerBase64: z.string().min(1).max(40_000_000),
// // // //           itemBase64: z.string().min(1).max(40_000_000),
// // // //           headerFilename: z.string().trim().min(1).max(255),
// // // //           itemFilename: z.string().trim().min(1).max(255),
// // // //           source: z.enum(["SRC", "CST"]),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         commitLinkedMemoImport({ ...input, createdBy: ctx.user.id })
// // // //       ),
// // // //   }),
// // // //   materials: router({
// // // //     page: protectedProcedure
// // // //       .input(z.object({
// // // //         search: z.string().max(160).optional(),
// // // //         page: z.number().int().min(1).optional(),
// // // //         pageSize: z.number().int().min(1).max(100).optional(),
// // // //       }).optional())
// // // //       .query(({ input }) =>
// // // //         warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20)
// // // //       ),
// // // //     previewPage: publicProcedure
// // // //       .input(z.object({
// // // //         search: z.string().max(160).optional(),
// // // //         page: z.number().int().min(1).optional(),
// // // //         pageSize: z.number().int().min(1).max(100).optional(),
// // // //       }).optional())
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20);
// // // //       }),
// // // //     list: protectedProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             search: z.string().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(5000).optional(),
// // // //             warehouseId: z.number().int().positive().optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(async ({ ctx, input }) => {
// // // //         if (input?.warehouseId)
// // // //           await assertWarehouseAccess(ctx.user, input.warehouseId);
// // // //         return warehouseDb.listMaterials(
// // // //           input?.search,
// // // //           input?.limit ?? 5000,
// // // //           input?.warehouseId,
// // // //           await getAccessibleWarehouseIds(ctx.user)
// // // //         );
// // // //       }),
// // // //     previewList: publicProcedure
// // // //       .input(
// // // //         z
// // // //           .object({
// // // //             search: z.string().max(160).optional(),
// // // //             limit: z.number().int().min(1).max(5000).optional(),
// // // //             warehouseId: z.number().int().positive().optional(),
// // // //           })
// // // //           .optional()
// // // //       )
// // // //       .query(({ ctx, input }) => {
// // // //         assertPreviewAllowed(ctx);
// // // //         return warehouseDb.listMaterials(
// // // //           input?.search,
// // // //           input?.limit ?? 5000,
// // // //           input?.warehouseId
// // // //         );
// // // //       }),
// // // //     create: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           code: z.string().trim().min(1).max(64),
// // // //           name: z.string().trim().min(1).max(500),
// // // //           description: z.string().trim().max(5000).optional(),
// // // //           unit: z.string().trim().min(1).max(64),
// // // //           barcode: z.string().trim().max(128).optional(),
// // // //           minimumStock: z.number().min(0).max(999999999),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.createMaterial(input, ctx.user.id)
// // // //       ),
// // // //     update: administratorProcedure
// // // //       .input(
// // // //         z.object({
// // // //           id: z.number().int().positive(),
// // // //           code: z.string().trim().min(1).max(64),
// // // //           name: z.string().trim().min(1).max(500),
// // // //           description: z.string().trim().max(5000).optional(),
// // // //           unit: z.string().trim().min(1).max(64),
// // // //           barcode: z.string().trim().max(128).optional(),
// // // //           minimumStock: z.number().min(0).max(999999999),
// // // //         })
// // // //       )
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.updateMaterial(input.id, input, ctx.user.id)
// // // //       ),
// // // //     deactivate: administratorProcedure
// // // //       .input(z.object({ id: z.number().int().positive() }))
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.deactivateMaterial(input.id, ctx.user.id)
// // // //       ),
// // // //     delete: administratorProcedure
// // // //       .input(z.object({ id: z.number().int().positive() }))
// // // //       .mutation(({ ctx, input }) =>
// // // //         warehouseDb.deleteMaterial(input.id, ctx.user.id)
// // // //       ),
// // // //   }),
// // // // });

// // // // export type AppRouter = typeof appRouter;



// // // import { TRPCError } from "@trpc/server";
// // // import { COOKIE_NAME } from "@shared/const";
// // // import { canEditMemo } from "@shared/memoEditWindow";
// // // import { z } from "zod";
// // // import { userRoles, WarehouseRole } from "../drizzle/schema";
// // // import * as warehouseDb from "./db";
// // // import {
// // //   commitCumulativeImport,
// // //   commitLinkedMemoImport,
// // // } from "./cumulativeImport";
// // // import {
// // //   importCategories,
// // //   validateMemoWorkbooks,
// // //   validateWorkbook,
// // // } from "./importValidator";
// // // import {
// // //   commitFinancialWorkbook,
// // //   validateFinancialWorkbook,
// // // } from "./financialImport";
// // // import { getSessionCookieOptions } from "./_core/cookies";
// // // import { ENV } from "./_core/env";
// // // import { sdk } from "./_core/sdk";
// // // import {
// // //   clearLocalLoginFailures,
// // //   isValidUsername,
// // //   isLocalLoginBlocked,
// // //   normalizeUsername,
// // //   recordLocalLoginFailure,
// // //   verifyLocalPassword,
// // // } from "./localAuth";
// // // import { systemRouter } from "./_core/systemRouter";
// // // import { getAlerts } from "./alerts";
// // // import { getLastBackupAt, isBackupOverdue } from "./backup";
// // // import { commitSqlImport, previewSqlImport } from "./sqlImport";
// // // import * as inventoryCountDb from "./inventoryCounts";
// // // import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

// // // const withRoles = (...roles: WarehouseRole[]) =>
// // //   protectedProcedure.use(({ ctx, next }) => {
// // //     const currentRole = String(ctx.user?.role ?? "").trim().toLowerCase();
// // //     const allowedRoles = roles.map(role => String(role).trim().toLowerCase());
// // //     // المدير يمتلك كل صلاحيات النظام، حتى لو أضيف إجراء جديد إلى دور محدد لاحقاً.
// // //     if (!ctx.user || (currentRole !== "admin" && !allowedRoles.includes(currentRole))) {
// // //       throw new TRPCError({
// // //         code: "FORBIDDEN",
// // //         message: "لا تملك الصلاحية المطلوبة لتنفيذ هذه العملية.",
// // //       });
// // //     }
// // //     return next();
// // //   });

// // // export const warehouseKeeperProcedure = withRoles("warehouse_keeper", "reviewer", "admin");
// // // export const dataEntryProcedure = withRoles(
// // //   "data_entry",
// // //   "warehouse_keeper",
// // //   "admin"
// // // );
// // // export const reviewerProcedure = withRoles("reviewer", "admin");
// // // export const administratorProcedure = withRoles("admin");

// // // // توحيد فحص دور المدير في كل المسارات، خصوصاً بعد بقاء جلسة قديمة في المتصفح.
// // // const isAdminUser = (user: { role: WarehouseRole }) =>
// // //   String(user.role).trim().toLowerCase() === "admin";

// // // async function assertWarehouseAccess(user: { id: number; role: WarehouseRole }, warehouseId: number) {
// // //   if (isAdminUser(user)) return;
// // //   const assigned = await warehouseDb.listUserWarehouses(user.id);
// // //   if (!assigned.some(warehouse => warehouse.id === warehouseId)) {
// // //     throw new TRPCError({
// // //       code: "FORBIDDEN",
// // //       message: "لا تملك صلاحية الوصول إلى هذا المستودع.",
// // //     });
// // //   }
// // // }

// // // async function getAccessibleWarehouseIds(user: any): Promise<number[] | null> {
// // //   if (isAdminUser(user)) return null;
// // //   const assigned = await warehouseDb.listUserWarehouses(user.id);
// // //   return assigned.map(warehouse => warehouse.id);
// // // }

// // // // معاينة التطوير تعرض بيانات حقيقية بلا تسجيل دخول، لذلك تقتصر على
// // // // الاتصال المحلي (loopback) في غير بيئة الإنتاج، أو تفعيل صريح بالبيئة.
// // // function assertPreviewAllowed(ctx: { req: any }) {
// // //   if (process.env.NODE_ENV === "production")
// // //     throw new TRPCError({ code: "FORBIDDEN" });
// // //   if (process.env.ALLOW_DEV_PREVIEW === "true") return;
// // //   const ip = String(
// // //     ctx.req?.ip || ctx.req?.socket?.remoteAddress || ""
// // //   ).replace(/^::ffff:/, "");
// // //   if (!["127.0.0.1", "::1", "localhost"].includes(ip))
// // //     throw new TRPCError({
// // //       code: "FORBIDDEN",
// // //       message:
// // //         "معاينة التطوير متاحة من الجهاز المحلي فقط. فعّل ALLOW_DEV_PREVIEW=true صراحة إذا كنت تعرف ما تفعل.",
// // //     });
// // // }

// // // export const appRouter = router({
// // //   system: systemRouter,
// // //   auth: router({
// // //     me: publicProcedure.query(opts => opts.ctx.user),
// // //     assignedWarehouses: protectedProcedure.query(({ ctx }) =>
// // //       warehouseDb.listUserWarehouses(ctx.user.id)
// // //     ),
// // //     loginWarehouses: publicProcedure.query(async () => {
// // //       const warehouses = await warehouseDb.listWarehouses("", 500);
// // //       return warehouses.filter(warehouse => warehouse.isActive);
// // //     }),
// // //     logout: publicProcedure.mutation(({ ctx }) => {
// // //       ctx.res.clearCookie(COOKIE_NAME, {
// // //         ...getSessionCookieOptions(ctx.req),
// // //         maxAge: -1,
// // //       });
// // //       return { success: true } as const;
// // //     }),
// // //     passwordLogin: publicProcedure
// // //       .input(
// // //         z.object({
// // //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// // //           password: z.string().min(1).max(128),
// // //           warehouseId: z.number().int().positive(),
// // //         })
// // //       )
// // //       .mutation(async ({ ctx, input }) => {
// // //         const username = normalizeUsername(input.username);
// // //         const clientIp = ctx.req.ip || ctx.req.socket.remoteAddress || "unknown";
// // //         const rateLimitKey = `${clientIp}:${username}`;
// // //         if (isLocalLoginBlocked(rateLimitKey))
// // //           throw new TRPCError({
// // //             code: "TOO_MANY_REQUESTS",
// // //             message: "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا.",
// // //           });

// // //         const credential = await warehouseDb.getUserCredentialByUsername(username);
// // //         const validPassword = await verifyLocalPassword(
// // //           input.password,
// // //           credential?.passwordHash
// // //         );
// // //         if (!credential || !validPassword) {
// // //           const blocked = recordLocalLoginFailure(rateLimitKey);
// // //           throw new TRPCError({
// // //             code: blocked ? "TOO_MANY_REQUESTS" : "UNAUTHORIZED",
// // //             message: blocked
// // //               ? "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا."
// // //               : "اسم المستخدم أو كلمة المرور غير صحيحة.",
// // //           });
// // //         }

// // //         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
// // //         if (!warehouse || !warehouse.isActive)
// // //           throw new TRPCError({
// // //             code: "BAD_REQUEST",
// // //             message: "المستودع المحدد غير موجود أو غير نشط.",
// // //           });
// // //         const assignedWarehouses = await warehouseDb.listUserWarehouses(credential.id);
// // //         if (
// // //           credential.role !== "admin" &&
// // //           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
// // //         )
// // //           throw new TRPCError({
// // //             code: "FORBIDDEN",
// // //             message: "لا يملك هذا الحساب صلاحية الدخول إلى المستودع المحدد.",
// // //           });

// // //         clearLocalLoginFailures(rateLimitKey);
// // //         const sessionToken = await sdk.createSessionToken(credential.openId, {
// // //           name: credential.name ?? credential.username ?? `Local user ${credential.id}`,
// // //           warehouseId: warehouse.id,
// // //           warehouseName: warehouse.name,
// // //           authVersion: credential.authVersion,
// // //         });
// // //         ctx.res.cookie(
// // //           COOKIE_NAME,
// // //           sessionToken,
// // //           getSessionCookieOptions(ctx.req)
// // //         );
// // //         await warehouseDb.touchUserLastSignedIn(credential.openId);
// // //         return {
// // //           success: true as const,
// // //           user: {
// // //             id: credential.id,
// // //             name: credential.name,
// // //             role: credential.role,
// // //             warehouseId: warehouse.id,
// // //             warehouseName: warehouse.name,
// // //           },
// // //         };
// // //       }),
// // //     localLogin: publicProcedure
// // //       .input(
// // //         z.object({
// // //           userId: z.number().int().positive(),
// // //           password: z.string().min(1).max(256),
// // //           warehouseId: z.number().int().positive(),
// // //         })
// // //       )
// // //       .mutation(async ({ ctx, input }) => {
// // //         if (!ENV.localDevLoginEnabled)
// // //           throw new TRPCError({
// // //             code: "FORBIDDEN",
// // //             message:
// // //               "الدخول المحلي غير مفعّل. شغّل المشروع عبر pnpm dev وأضف LOCAL_DEV_LOGIN_ENABLED=true إلى ملف .env.",
// // //           });
// // //         if (
// // //           !ENV.localDevLoginPassword ||
// // //           input.password !== ENV.localDevLoginPassword
// // //         )
// // //           throw new TRPCError({
// // //             code: "UNAUTHORIZED",
// // //             message: "كلمة مرور الدخول المحلي غير صحيحة.",
// // //           });
// // //         const user = await warehouseDb.getUserById(input.userId);
// // //         if (!user)
// // //           throw new TRPCError({
// // //             code: "NOT_FOUND",
// // //             message: `لم يُعثر على المستخدم المحلي رقم ${input.userId} في قاعدة البيانات.`,
// // //           });
// // //         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
// // //         if (!warehouse || !warehouse.isActive)
// // //           throw new TRPCError({
// // //             code: "BAD_REQUEST",
// // //             message: "المستودع المحدد غير موجود أو غير نشط.",
// // //           });
// // //         const assignedWarehouses = await warehouseDb.listUserWarehouses(user.id);
// // //         if (
// // //           !isAdminUser(user) &&
// // //           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
// // //         )
// // //           throw new TRPCError({
// // //             code: "FORBIDDEN",
// // //             message:
// // //               "هذا المستخدم غير مسند إلى المستودع المحدد. اطلب من المدير إسناده أولاً.",
// // //           });
// // //         const sessionToken = await sdk.createSessionToken(user.openId, {
// // //           name: user.name ?? `Local user ${user.id}`,
// // //           warehouseId: warehouse.id,
// // //           warehouseName: warehouse.name,
// // //           authVersion: user.authVersion,
// // //         });
// // //         ctx.res.cookie(
// // //           COOKIE_NAME,
// // //           sessionToken,
// // //           getSessionCookieOptions(ctx.req)
// // //         );
// // //         return {
// // //           success: true,
// // //           user: {
// // //             id: user.id,
// // //             name: user.name,
// // //             role: user.role,
// // //             warehouseId: warehouse.id,
// // //             warehouseName: warehouse.name,
// // //           },
// // //         } as const;
// // //       }),
// // //   }),
// // //   users: router({
// // //     list: administratorProcedure.query(() => warehouseDb.listUsers()),
// // //     previewList: publicProcedure.query(({ ctx }) => {
// // //       assertPreviewAllowed(ctx);
// // //       return warehouseDb.listUsers();
// // //     }),
// // //     updateAccess: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           id: z.number().int().nonnegative(),
// // //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// // //           password: z.preprocess(
// // //             value => (value === "" ? undefined : value),
// // //             z.string().min(12).max(128).optional()
// // //           ),
// // //           role: z.enum(userRoles),
// // //           warehouseIds: z.array(z.number().int().positive()).max(500),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.updateUserAccess({ ...input, actorId: ctx.user.id })
// // //       ),
// // //     create: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           name: z.string().trim().min(2).max(160),
// // //           email: z.string().trim().email().optional().or(z.literal("")),
// // //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// // //           password: z.string().min(12).max(128),
// // //           role: z.enum(userRoles),
// // //           warehouseIds: z.array(z.number().int().positive()).max(500),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.createLocalUser({ ...input, actorId: ctx.user.id })
// // //       ),
// // //   }),
// // //   adminAudit: router({
// // //     list: administratorProcedure
// // //       .input(
// // //         z
// // //           .object({ limit: z.number().int().min(1).max(500).optional() })
// // //           .optional()
// // //       )
// // //       .query(({ input }) => warehouseDb.listAdminAuditLogs(input?.limit)),
// // //     previewList: publicProcedure
// // //       .input(
// // //         z
// // //           .object({ limit: z.number().int().min(1).max(500).optional() })
// // //           .optional()
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listAdminAuditLogs(input?.limit);
// // //       }),
// // //   }),
// // //   warehouse: router({
// // //     dashboard: protectedProcedure.query(async ({ ctx }) =>
// // //       warehouseDb.getWarehouseDashboard(
// // //         await getAccessibleWarehouseIds(ctx.user)
// // //       )
// // //     ),
// // //     previewDashboard: publicProcedure.query(({ ctx }) => {
// // //       assertPreviewAllowed(ctx);
// // //       return warehouseDb.getWarehouseDashboard();
// // //     }),
// // //     importStatus: administratorProcedure.query(() => ({ permitted: true })),
// // //     memoReviewAccess: reviewerProcedure.query(() => ({ permitted: true })),
// // //     memoEntryAccess: dataEntryProcedure.query(() => ({ permitted: true })),
// // //     stockAccess: warehouseKeeperProcedure.query(() => ({ permitted: true })),
// // //     alerts: protectedProcedure.query(async ({ ctx }) =>
// // //       getAlerts(await getAccessibleWarehouseIds(ctx.user))
// // //     ),
// // //     backupStatus: administratorProcedure.query(async () => {
// // //       const db = await warehouseDb.getDb();
// // //       const lastBackupAt = await getLastBackupAt(db);
// // //       return { lastBackupAt, overdue: isBackupOverdue(lastBackupAt) };
// // //     }),
// // //   }),
// // //   entities: router({
// // //     overview: protectedProcedure.query(async ({ ctx }) => {
// // //       const overview = await warehouseDb.getEntitiesOverview();
// // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //       return allowed === null
// // //         ? overview
// // //         : {
// // //             ...overview,
// // //             warehouses: overview.warehouses.filter(row =>
// // //               allowed.includes(row.id)
// // //             ),
// // //           };
// // //     }),
// // //     previewOverview: publicProcedure.query(({ ctx }) => {
// // //       assertPreviewAllowed(ctx);
// // //       return warehouseDb.getEntitiesOverview();
// // //     }),
// // //     listWarehouses: protectedProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             search: z.string().max(160).optional(),
// // //             limit: z.number().int().min(1).max(500).optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(async ({ ctx, input }) => {
// // //         const rows = await warehouseDb.listWarehouses(input?.search, input?.limit);
// // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.id));
// // //       }),
// // //     previewListWarehouses: publicProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             search: z.string().max(160).optional(),
// // //             limit: z.number().int().min(1).max(500).optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listWarehouses(input?.search, input?.limit);
// // //       }),
// // //     listParties: protectedProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             search: z.string().max(160).optional(),
// // //             limit: z.number().int().min(1).max(5000).optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ input }) =>
// // //         warehouseDb.listParties(input?.search, input?.limit ?? 5000)
// // //       ),
// // //     previewListParties: publicProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             search: z.string().max(160).optional(),
// // //             limit: z.number().int().min(1).max(5000).optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listParties(input?.search, input?.limit ?? 5000);
// // //       }),
// // //     createWarehouse: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           code: z.string().trim().min(1).max(64),
// // //           name: z.string().trim().min(1).max(255),
// // //           // kind: z.enum(["central", "branch", "storage"]),
// // //           kind: z.enum(["central", "branch", "storage"]).nullable(),
// // //           notes: z.string().trim().max(5000).optional(),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.createWarehouse(input, ctx.user.id)
// // //       ),
// // //     updateWarehouse: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           id: z.number().int().positive(),
// // //           code: z.string().trim().min(1).max(64),
// // //           name: z.string().trim().min(1).max(255),
// // //           // kind: z.enum(["central", "branch", "storage"]),
// // //           kind: z.enum(["central", "branch", "storage"]).nullable(),
// // //           notes: z.string().trim().max(5000).optional(),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.updateWarehouse(input.id, input, ctx.user.id)
// // //       ),
// // //     deactivateWarehouse: administratorProcedure
// // //       .input(z.object({ id: z.number().int().positive() }))
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.deactivateWarehouse(input.id, ctx.user.id)
// // //       ),
// // //     deleteWarehouse: administratorProcedure
// // //       .input(z.object({ id: z.number().int().positive() }))
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.deleteWarehouse(input.id, ctx.user.id)
// // //       ),
// // //     createParty: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           legacyNumber: z.string().trim().max(64).optional(),
// // //           name: z.string().trim().min(1).max(255),
// // //           type: z.enum(["supplier", "recipient", "both", "internal"]),
// // //           phone: z.string().trim().max(64).optional(),
// // //           address: z.string().trim().max(5000).optional(),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.createParty(input, ctx.user.id)
// // //       ),
// // //     updateParty: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           id: z.number().int().positive(),
// // //           legacyNumber: z.string().trim().max(64).optional(),
// // //           name: z.string().trim().min(1).max(255),
// // //           type: z.enum(["supplier", "recipient", "both", "internal"]),
// // //           phone: z.string().trim().max(64).optional(),
// // //           address: z.string().trim().max(5000).optional(),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.updateParty(input.id, input, ctx.user.id)
// // //       ),
// // //     deactivateParty: administratorProcedure
// // //       .input(z.object({ id: z.number().int().positive() }))
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.deactivateParty(input.id, ctx.user.id)
// // //       ),
// // //     listColleges: protectedProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             search: z.string().max(160).optional(),
// // //             limit: z.number().int().min(1).max(500).optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ input }) =>
// // //         warehouseDb.listColleges(input?.search, input?.limit)
// // //       ),
// // //     previewListColleges: publicProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             search: z.string().max(160).optional(),
// // //             limit: z.number().int().min(1).max(500).optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listColleges(input?.search, input?.limit);
// // //       }),
// // //     createCollege: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           code: z.string().trim().max(64).optional(),
// // //           name: z.string().trim().min(1).max(255),
// // //           notes: z.string().trim().max(5000).optional(),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.createCollege(input, ctx.user.id)
// // //       ),
// // //     updateCollege: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           id: z.number().int().positive(),
// // //           code: z.string().trim().max(64).optional(),
// // //           name: z.string().trim().min(1).max(255),
// // //           notes: z.string().trim().max(5000).optional(),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.updateCollege(input.id, input, ctx.user.id)
// // //       ),
// // //     deactivateCollege: administratorProcedure
// // //       .input(z.object({ id: z.number().int().positive() }))
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.deactivateCollege(input.id, ctx.user.id)
// // //       ),
// // //   }),
// // //   memos: router({
// // //     list: protectedProcedure
// // //       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
// // //       .query(async ({ ctx, input }) => {
// // //         const rows = await warehouseDb.listMemos(input.type);
// // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// // //       }),
// // //     previewList: publicProcedure
// // //       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listMemos(input.type);
// // //       }),
// // //     nextSerialNumber: protectedProcedure
// // //       .input(
// // //         z.object({
// // //           type: z.enum(["inbound", "outbound"]),
// // //           classification: z.enum([
// // //             "purchase",
// // //             "adjustment",
// // //             "transfer",
// // //             "return",
// // //           ]),
// // //           folderNumber: z.string().trim().max(64).optional(),
// // //         })
// // //       )
// // //       .query(({ input }) =>
// // //         warehouseDb.getNextMemoSerialNumber(
// // //           input.type,
// // //           input.classification,
// // //           input.folderNumber
// // //         )
// // //       ),
// // //     previewNextSerialNumber: publicProcedure
// // //       .input(
// // //         z.object({
// // //           type: z.enum(["inbound", "outbound"]),
// // //           classification: z.enum([
// // //             "purchase",
// // //             "adjustment",
// // //             "transfer",
// // //             "return",
// // //           ]),
// // //           folderNumber: z.string().trim().max(64).optional(),
// // //         })
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.getNextMemoSerialNumber(
// // //           input.type,
// // //           input.classification,
// // //           input.folderNumber
// // //         );
// // //       }),
// // //     nextMemoId: protectedProcedure.query(() => warehouseDb.getNextMemoId()),
// // //     previewNextMemoId: publicProcedure.query(({ ctx }) => {
// // //       assertPreviewAllowed(ctx);
// // //       return warehouseDb.getNextMemoId();
// // //     }),
// // //     create: dataEntryProcedure
// // //       .input(
// // //         z.object({
// // //           type: z.enum(["inbound", "outbound"]),
// // //           classification: z.enum([
// // //             "purchase",
// // //             "adjustment",
// // //             "transfer",
// // //             "return",
// // //           ]),
// // //           memoNumber: z.string().trim().min(1).max(64),
// // //           warehouseId: z.number().int().positive(),
// // //           partyId: z.number().int().positive().optional(),
// // //           folderNumber: z.string().trim().max(64).optional(),
// // //           orderNumber: z.string().trim().max(128).optional(),
// // //           orderDate: z.date().optional(),
// // //           invoiceNumber: z.string().trim().max(128).optional(),
// // //           invoiceDate: z.date().optional(),
// // //           referenceNumber: z.string().trim().max(128).optional(),
// // //           memoDate: z.date(),
// // //           notes: z.string().trim().max(5000).optional(),
// // //           items: z
// // //             .array(
// // //               z.object({
// // //                 materialId: z.number().int().positive(),
// // //                 quantity: z.number().positive(),
// // //                 unitPrice: z.number().min(0).optional(),
// // //                 notes: z.string().trim().max(2000).optional(),
// // //               })
// // //             )
// // //             .min(1),
// // //         })
// // //       )
// // //       .mutation(async ({ ctx, input }) => {
// // //         let warehouseId = input.warehouseId;
// // //         if (ctx.user.role !== "admin") {
// // //           const assigned = await warehouseDb.listUserWarehouses(ctx.user.id);
// // //           const sessionWarehouseId = (ctx.user as { warehouseId?: number | null }).warehouseId;
// // //           const assignedWarehouseId =
// // //             sessionWarehouseId && assigned.some(row => row.id === sessionWarehouseId)
// // //               ? sessionWarehouseId
// // //               : assigned.length === 1
// // //                 ? assigned[0].id
// // //                 : null;
// // //           if (!assignedWarehouseId) {
// // //             throw new TRPCError({
// // //               code: "FORBIDDEN",
// // //               message: "لا يوجد مستودع واحد مسند إلى حسابك. اطلب من المدير إسناد المستودع.",
// // //             });
// // //           }
// // //           if (input.warehouseId !== assignedWarehouseId) {
// // //             throw new TRPCError({
// // //               code: "FORBIDDEN",
// // //               message: "لا يمكنك إنشاء مذكرة على مستودع غير مستودعك المسند.",
// // //             });
// // //           }
// // //           warehouseId = assignedWarehouseId;
// // //         }
// // //         await assertWarehouseAccess(ctx.user, warehouseId);
// // //         return warehouseDb.createMemo({
// // //           ...input,
// // //           warehouseId,
// // //           createdBy: ctx.user.id,
// // //         });
// // //       }),
// // //     details: protectedProcedure
// // //       .input(z.object({ id: z.number().int().nonnegative() }))
// // //       .query(async ({ ctx, input }) => {
// // //         const memo = await warehouseDb.getMemoDetails(input.id);
// // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // //         return memo;
// // //       }),
// // //     detailsByNumber: protectedProcedure
// // //       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
// // //       .query(async ({ ctx, input }) => {
// // //         const memo = await warehouseDb.getMemoDetailsByNumber(input.memoNumber);
// // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // //         return memo;
// // //       }),
// // //     update: dataEntryProcedure
// // //       .input(
// // //         z.object({
// // //           id: z.number().int().nonnegative(),
// // //           classification: z.enum([
// // //             "purchase",
// // //             "adjustment",
// // //             "transfer",
// // //             "return",
// // //           ]),
// // //           memoNumber: z.string().trim().min(1).max(64),
// // //           warehouseId: z.number().int().positive(),
// // //           partyId: z.number().int().positive().optional(),
// // //           folderNumber: z.string().trim().max(64).optional(),
// // //           orderNumber: z.string().trim().max(128).optional(),
// // //           orderDate: z.date().optional(),
// // //           invoiceNumber: z.string().trim().max(128).optional(),
// // //           invoiceDate: z.date().optional(),
// // //           referenceNumber: z.string().trim().max(128).optional(),
// // //           memoDate: z.date(),
// // //           notes: z.string().trim().max(5000).optional(),
// // //           items: z
// // //             .array(
// // //               z.object({
// // //                 materialId: z.number().int().positive(),
// // //                 quantity: z.number().positive(),
// // //                 unitPrice: z.number().min(0).optional(),
// // //                 notes: z.string().trim().max(2000).optional(),
// // //               })
// // //             )
// // //             .min(1),
// // //         })
// // //       )
// // //       .mutation(async ({ ctx, input }) => {
// // //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// // //         const existing = await warehouseDb.getMemoDetails(input.id);
// // //         await assertWarehouseAccess(ctx.user, existing.warehouseId);
// // //         // أمين السر (warehouse_keeper): شهر تقويمي واحد من إنشاء المذكرة فقط.
// // //         // admin وdata_entry بلا حدّ؛ reviewer وuser ممنوعان أصلًا من هذا الإجراء.
// // //         if (!canEditMemo(ctx.user.role, existing.createdAt)) {
// // //           throw new TRPCError({
// // //             code: "FORBIDDEN",
// // //             message:
// // //               "انتهت مهلة تعديل هذه المذكرة لأمين السر (شهر واحد من تاريخ إنشائها). يمكن للإدارة أو إدخال البيانات إجراء التعديل.",
// // //           });
// // //         }
// // //         return warehouseDb.updateMemo({ ...input, updatedBy: ctx.user.id });
// // //       }),
// // //     previewDetails: publicProcedure
// // //       .input(z.object({ id: z.number().int().nonnegative() }))
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.getMemoDetails(input.id);
// // //       }),
// // //     previewDetailsByNumber: publicProcedure
// // //       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.getMemoDetailsByNumber(input.memoNumber);
// // //       }),
// // //     cancel: administratorProcedure
// // //       .input(z.object({ id: z.number().int().positive() }))
// // //       .mutation(async ({ ctx, input }) => {
// // //         const memo = await warehouseDb.getMemoDetails(input.id);
// // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // //         return warehouseDb.cancelMemo(input.id, ctx.user.id);
// // //       }),
// // //     approve: reviewerProcedure
// // //       .input(z.object({ id: z.number().int().nonnegative() }))
// // //       .mutation(() => {
// // //         throw new TRPCError({
// // //           code: "BAD_REQUEST",
// // //           message: "لم يعد هناك اعتماد منفصل؛ يتم التحقق وترحيل المخزون عند إنشاء المذكرة.",
// // //         });
// // //       }),
// // //     delete: dataEntryProcedure
// // //       .input(z.object({ id: z.number().int().positive() }))
// // //       .mutation(async ({ ctx, input }) => {
// // //         const memo = await warehouseDb.getMemoDetails(input.id);
// // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // //         return warehouseDb.deleteMemo(input.id, ctx.user.id, ctx.user.role);
// // //       }),
// // //   }),
// // //   finance: router({
// // //     entries: protectedProcedure.query(async ({ ctx }) => {
// // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //       return warehouseDb.listFinancialEntries(allowed);
// // //     }),
// // //     reconciliationSummary: protectedProcedure.query(async ({ ctx }) => {
// // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //       return warehouseDb.listFinanceReconciliationSummary(allowed);
// // //     }),
// // //     coordinationIncoming: protectedProcedure.query(async ({ ctx }) => {
// // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //       return warehouseDb.listCoordinationIncoming(allowed);
// // //     }),
// // //     reconcileAll: reviewerProcedure.mutation(async ({ ctx }) => {
// // //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //       const memos = [
// // //         ...(await warehouseDb.listMemos("inbound")),
// // //         ...(await warehouseDb.listMemos("outbound")),
// // //       ].filter(memo => memo.status !== "cancelled" && (allowed === null || allowed.includes(memo.warehouseId)));
// // //       let matched = 0;
// // //       let mismatch = 0;
// // //       let notFound = 0;
// // //       for (const memo of memos) {
// // //         const result = await warehouseDb.reconcileMemo(memo.id, ctx.user.id);
// // //         if (result.status === "matched") matched += 1;
// // //         else if (result.status === "mismatch") mismatch += 1;
// // //         else if (result.status === "not_found") notFound += 1;
// // //       }
// // //       return { total: memos.length, matched, mismatch, notFound };
// // //     }),
// // //     validateImport: administratorProcedure
// // //       .input(z.object({
// // //         base64: z.string().min(1).max(40_000_000),
// // //         filename: z.string().trim().max(255).optional(),
// // //       }))
// // //       .mutation(({ input }) => validateFinancialWorkbook(input.base64, input.filename)),
// // //     commitImport: administratorProcedure
// // //       .input(z.object({
// // //         base64: z.string().min(1).max(40_000_000),
// // //         filename: z.string().trim().min(1).max(255),
// // //       }))
// // //       .mutation(({ ctx, input }) =>
// // //         commitFinancialWorkbook({ ...input, createdBy: ctx.user.id })
// // //       ),
// // //     reconciliation: protectedProcedure
// // //       .input(z.object({ memoId: z.number().int().nonnegative() }))
// // //       .query(async ({ ctx, input }) => {
// // //         const memo = await warehouseDb.getMemoDetails(input.memoId);
// // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // //         return warehouseDb.getMemoReconciliation(input.memoId);
// // //       }),
// // //     reconcile: reviewerProcedure
// // //       .input(z.object({ memoId: z.number().int().nonnegative() }))
// // //       .mutation(async ({ ctx, input }) => {
// // //         const memo = await warehouseDb.getMemoDetails(input.memoId);
// // //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// // //         return warehouseDb.reconcileMemo(input.memoId, ctx.user.id);
// // //       }),
// // //   }),
// // //   statistics: router({
// // //     dashboard: warehouseKeeperProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             fromDate: z.date().optional(),
// // //             toDate: z.date().optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(async ({ ctx, input }) =>
// // //         warehouseDb.getWarehouseStatistics({
// // //           ...(input ?? {}),
// // //           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
// // //         })
// // //       ),
// // //     previewDashboard: publicProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             fromDate: z.date().optional(),
// // //             toDate: z.date().optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.getWarehouseStatistics(input ?? {});
// // //       }),
// // //     deliveredQuantity: warehouseKeeperProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             partyId: z.number().int().positive().optional(),
// // //             materialId: z.number().int().positive().optional(),
// // //             fromDate: z.date().optional(),
// // //             toDate: z.date().optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(async ({ ctx, input }) =>
// // //         warehouseDb.getDeliveredQuantityStatistics({
// // //           ...(input ?? {}),
// // //           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
// // //         })
// // //       ),
// // //     previewDeliveredQuantity: publicProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             partyId: z.number().int().positive().optional(),
// // //             materialId: z.number().int().positive().optional(),
// // //             fromDate: z.date().optional(),
// // //             toDate: z.date().optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.getDeliveredQuantityStatistics(input ?? {});
// // //       }),
// // //     materialWarehouseBalance: warehouseKeeperProcedure
// // //       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
// // //       .query(async ({ ctx, input }) => {
// // //         if (input.warehouseId) await assertWarehouseAccess(ctx.user, input.warehouseId);
// // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //         return warehouseDb.getMaterialWarehouseBalance({ ...input, allowedWarehouseIds: allowed });
// // //       }),
// // //     previewMaterialWarehouseBalance: publicProcedure
// // //       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
// // //       .query(async ({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.getMaterialWarehouseBalance(input);
// // //       }),
// // //     materialWarehouseCostEstimate: warehouseKeeperProcedure
// // //       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
// // //       .query(async ({ ctx, input }) => {
// // //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// // //         return warehouseDb.getMaterialWarehouseCostEstimate(input);
// // //       }),
// // //     previewMaterialWarehouseCostEstimate: publicProcedure
// // //       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
// // //       .query(async ({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.getMaterialWarehouseCostEstimate(input);
// // //       }),
// // //   }),
// // //   reports: router({
// // //     journalLines: protectedProcedure
// // //       .input(
// // //         z.object({
// // //           type: z.enum(["inbound", "outbound"]),
// // //           fromDate: z.date().optional(),
// // //           toDate: z.date().optional(),
// // //         })
// // //       )
// // //       .query(async ({ ctx, input }) => {
// // //         const rows = await warehouseDb.listJournalLines(input);
// // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// // //       }),
// // //     previewJournalLines: publicProcedure
// // //       .input(
// // //         z.object({
// // //           type: z.enum(["inbound", "outbound"]),
// // //           fromDate: z.date().optional(),
// // //           toDate: z.date().optional(),
// // //         })
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listJournalLines(input);
// // //       }),
// // //   }),
// // //   inventory: router({
// // //     countMaterials: warehouseKeeperProcedure
// // //       .input(z.object({ warehouseId: z.number().int().positive() }))
// // //       .query(async ({ ctx, input }) => {
// // //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// // //         return inventoryCountDb.listInventoryCountMaterials(input.warehouseId);
// // //       }),
// // //     counts: warehouseKeeperProcedure.query(async ({ ctx }) =>
// // //       inventoryCountDb.listInventoryCounts(await getAccessibleWarehouseIds(ctx.user))
// // //     ),
// // //     createCount: warehouseKeeperProcedure
// // //       .input(z.object({
// // //         warehouseId: z.number().int().positive(),
// // //         countDate: z.coerce.date(),
// // //         notes: z.string().trim().max(5000).optional(),
// // //         items: z.array(z.object({
// // //           materialId: z.number().int().positive(),
// // //           actualQuantity: z.string().regex(/^\d+(\.\d{1,3})?$/),
// // //           notes: z.string().trim().max(2000).optional(),
// // //         })).min(1),
// // //       }))
// // //       .mutation(async ({ ctx, input }) => {
// // //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// // //         return inventoryCountDb.createInventoryCount({ ...input, createdBy: ctx.user.id });
// // //       }),
// // //     submitCount: warehouseKeeperProcedure
// // //       .input(z.object({ countId: z.number().int().positive() }))
// // //       .mutation(({ ctx, input }) => inventoryCountDb.submitInventoryCount(input.countId, ctx.user.id)),
// // //     approveCount: reviewerProcedure
// // //       .input(z.object({ countId: z.number().int().positive() }))
// // //       .mutation(({ ctx, input }) => inventoryCountDb.approveInventoryCount(input.countId, ctx.user.id)),
// // //     listBalances: protectedProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             fromDate: z.date().optional(),
// // //             toDate: z.date().optional(),
// // //             search: z.string().trim().max(160).optional(),
// // //             limit: z.number().int().min(1).max(100).optional(),
// // //             offset: z.number().int().min(0).optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(async ({ ctx, input }) => {
// // //         const rows = await warehouseDb.listInventoryBalancePage(input);
// // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //         return allowed === null ? rows : { ...rows, rows: rows.rows.filter(row => allowed.includes(row.warehouseId)) };
// // //       }),
// // //     previewBalances: publicProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             fromDate: z.date().optional(),
// // //             toDate: z.date().optional(),
// // //             search: z.string().trim().max(160).optional(),
// // //             limit: z.number().int().min(1).max(100).optional(),
// // //             offset: z.number().int().min(0).optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listInventoryBalancePage(input);
// // //       }),
// // //     reportBalances: protectedProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             fromDate: z.date().optional(),
// // //             toDate: z.date().optional(),
// // //             search: z.string().trim().max(160).optional(),
// // //             onlyMoved: z.boolean().optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(async ({ ctx, input }) => {
// // //         const rows = await warehouseDb.listInventoryBalances(input);
// // //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// // //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// // //       }),
// // //     previewReportBalances: publicProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             fromDate: z.date().optional(),
// // //             toDate: z.date().optional(),
// // //             search: z.string().trim().max(160).optional(),
// // //             onlyMoved: z.boolean().optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listInventoryBalances(input);
// // //       }),
// // //     materialCard: protectedProcedure
// // //       .input(
// // //         z.object({
// // //           materialId: z.number().int().positive(),
// // //           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
// // //           warehouseId: z.number().int().positive().optional(),
// // //           partyId: z.number().int().positive().nullable().optional(),
// // //         })
// // //       )
// // //       .query(async ({ ctx, input }) => {
// // //         const allowedWarehouseIds = await getAccessibleWarehouseIds(ctx.user);
// // //         if (input.warehouseId !== undefined) {
// // //           await assertWarehouseAccess(ctx.user, input.warehouseId);
// // //           return warehouseDb.getMaterialCard({ ...input, warehouseIds: [input.warehouseId] });
// // //         }
// // //         if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
// // //           throw new TRPCError({ code: "FORBIDDEN", message: "لا يوجد مستودع مسند إليك لعرض بطاقة المادة." });
// // //         return warehouseDb.getMaterialCard({ ...input, warehouseIds: allowedWarehouseIds ?? undefined });
// // //       }),
// // //     previewMaterialCard: publicProcedure
// // //       .input(
// // //         z.object({
// // //           materialId: z.number().int().positive(),
// // //           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
// // //           warehouseId: z.number().int().positive().optional(),
// // //           partyId: z.number().int().positive().nullable().optional(),
// // //         })
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.getMaterialCard(input);
// // //       }),
// // //   }),
// // //   imports: router({
// // //     validate: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           category: z.enum(importCategories),
// // //           base64: z.string().min(1).max(40_000_000),
// // //         })
// // //       )
// // //       .mutation(({ input }) => validateWorkbook(input.category, input.base64)),
// // //     validateMemos: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           headerBase64: z.string().min(1).max(40_000_000),
// // //           itemBase64: z.string().min(1).max(40_000_000),
// // //         })
// // //       )
// // //       .mutation(({ input }) =>
// // //         validateMemoWorkbooks(input.headerBase64, input.itemBase64)
// // //       ),
// // //     commit: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           category: z.enum(importCategories),
// // //           base64: z.string().min(1).max(40_000_000),
// // //           filename: z.string().trim().min(1).max(255),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         commitCumulativeImport({ ...input, createdBy: ctx.user.id })
// // //       ),
// // //     previewSql: administratorProcedure
// // //       .input(z.object({ base64: z.string().min(1).max(40_000_000) }))
// // //       .mutation(({ input }) => previewSqlImport(input.base64)),
// // //     commitSql: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           base64: z.string().min(1).max(40_000_000),
// // //           filename: z.string().trim().min(1).max(255),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         commitSqlImport({ ...input, createdBy: ctx.user.id })
// // //       ),
// // //     commitMemos: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           headerBase64: z.string().min(1).max(40_000_000),
// // //           itemBase64: z.string().min(1).max(40_000_000),
// // //           headerFilename: z.string().trim().min(1).max(255),
// // //           itemFilename: z.string().trim().min(1).max(255),
// // //           source: z.enum(["SRC", "CST"]),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         commitLinkedMemoImport({ ...input, createdBy: ctx.user.id })
// // //       ),
// // //   }),
// // //   materials: router({
// // //     page: protectedProcedure
// // //       .input(z.object({
// // //         search: z.string().max(160).optional(),
// // //         page: z.number().int().min(1).optional(),
// // //         pageSize: z.number().int().min(1).max(100).optional(),
// // //       }).optional())
// // //       .query(({ input }) =>
// // //         warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20)
// // //       ),
// // //     previewPage: publicProcedure
// // //       .input(z.object({
// // //         search: z.string().max(160).optional(),
// // //         page: z.number().int().min(1).optional(),
// // //         pageSize: z.number().int().min(1).max(100).optional(),
// // //       }).optional())
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20);
// // //       }),
// // //     list: protectedProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             search: z.string().max(160).optional(),
// // //             limit: z.number().int().min(1).max(5000).optional(),
// // //             warehouseId: z.number().int().positive().optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(async ({ ctx, input }) => {
// // //         if (input?.warehouseId)
// // //           await assertWarehouseAccess(ctx.user, input.warehouseId);
// // //         return warehouseDb.listMaterials(
// // //           input?.search,
// // //           input?.limit ?? 5000,
// // //           input?.warehouseId,
// // //           await getAccessibleWarehouseIds(ctx.user)
// // //         );
// // //       }),
// // //     previewList: publicProcedure
// // //       .input(
// // //         z
// // //           .object({
// // //             search: z.string().max(160).optional(),
// // //             limit: z.number().int().min(1).max(5000).optional(),
// // //             warehouseId: z.number().int().positive().optional(),
// // //           })
// // //           .optional()
// // //       )
// // //       .query(({ ctx, input }) => {
// // //         assertPreviewAllowed(ctx);
// // //         return warehouseDb.listMaterials(
// // //           input?.search,
// // //           input?.limit ?? 5000,
// // //           input?.warehouseId
// // //         );
// // //       }),
// // //     create: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           code: z.string().trim().min(1).max(64),
// // //           name: z.string().trim().min(1).max(500),
// // //           description: z.string().trim().max(5000).optional(),
// // //           unit: z.string().trim().min(1).max(64),
// // //           barcode: z.string().trim().max(128).optional(),
// // //           minimumStock: z.number().min(0).max(999999999),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.createMaterial(input, ctx.user.id)
// // //       ),
// // //     update: administratorProcedure
// // //       .input(
// // //         z.object({
// // //           id: z.number().int().positive(),
// // //           code: z.string().trim().min(1).max(64),
// // //           name: z.string().trim().min(1).max(500),
// // //           description: z.string().trim().max(5000).optional(),
// // //           unit: z.string().trim().min(1).max(64),
// // //           barcode: z.string().trim().max(128).optional(),
// // //           minimumStock: z.number().min(0).max(999999999),
// // //         })
// // //       )
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.updateMaterial(input.id, input, ctx.user.id)
// // //       ),
// // //     deactivate: administratorProcedure
// // //       .input(z.object({ id: z.number().int().positive() }))
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.deactivateMaterial(input.id, ctx.user.id)
// // //       ),
// // //     delete: administratorProcedure
// // //       .input(z.object({ id: z.number().int().positive() }))
// // //       .mutation(({ ctx, input }) =>
// // //         warehouseDb.deleteMaterial(input.id, ctx.user.id)
// // //       ),
// // //   }),
// // // });

// // // export type AppRouter = typeof appRouter;




// // import { TRPCError } from "@trpc/server";
// // import { COOKIE_NAME } from "@shared/const";
// // import { canEditMemo } from "@shared/memoEditWindow";
// // import { z } from "zod";
// // import { userRoles, WarehouseRole } from "../drizzle/schema";
// // import * as warehouseDb from "./db";
// // import {
// //   commitCumulativeImport,
// //   commitLinkedMemoImport,
// // } from "./cumulativeImport";
// // import {
// //   importCategories,
// //   validateMemoWorkbooks,
// //   validateWorkbook,
// // } from "./importValidator";
// // import {
// //   commitFinancialWorkbook,
// //   validateFinancialWorkbook,
// // } from "./financialImport";
// // import { getSessionCookieOptions } from "./_core/cookies";
// // import { ENV } from "./_core/env";
// // import { sdk } from "./_core/sdk";
// // import {
// //   clearLocalLoginFailures,
// //   isValidUsername,
// //   isLocalLoginBlocked,
// //   normalizeUsername,
// //   recordLocalLoginFailure,
// //   verifyLocalPassword,
// // } from "./localAuth";
// // import { systemRouter } from "./_core/systemRouter";
// // import { getAlerts } from "./alerts";
// // import { getLastBackupAt, isBackupOverdue } from "./backup";
// // import { commitSqlImport, previewSqlImport } from "./sqlImport";
// // import * as inventoryCountDb from "./inventoryCounts";
// // import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

// // const withRoles = (...roles: WarehouseRole[]) =>
// //   protectedProcedure.use(({ ctx, next }) => {
// //     const currentRole = String(ctx.user?.role ?? "").trim().toLowerCase();
// //     const allowedRoles = roles.map(role => String(role).trim().toLowerCase());
// //     // المدير يمتلك كل صلاحيات النظام، حتى لو أضيف إجراء جديد إلى دور محدد لاحقاً.
// //     if (!ctx.user || (currentRole !== "admin" && !allowedRoles.includes(currentRole))) {
// //       throw new TRPCError({
// //         code: "FORBIDDEN",
// //         message: "لا تملك الصلاحية المطلوبة لتنفيذ هذه العملية.",
// //       });
// //     }
// //     return next();
// //   });

// // export const warehouseKeeperProcedure = withRoles("warehouse_keeper", "reviewer", "admin");
// // export const dataEntryProcedure = withRoles(
// //   "data_entry",
// //   "warehouse_keeper",
// //   "admin"
// // );
// // export const reviewerProcedure = withRoles("reviewer", "admin");
// // export const administratorProcedure = withRoles("admin");

// // // توحيد فحص دور المدير في كل المسارات، خصوصاً بعد بقاء جلسة قديمة في المتصفح.
// // const isAdminUser = (user: { role: WarehouseRole }) =>
// //   String(user.role).trim().toLowerCase() === "admin";

// // async function assertWarehouseAccess(user: { id: number; role: WarehouseRole }, warehouseId: number) {
// //   if (isAdminUser(user)) return;
// //   const assigned = await warehouseDb.listUserWarehouses(user.id);
// //   if (!assigned.some(warehouse => warehouse.id === warehouseId)) {
// //     throw new TRPCError({
// //       code: "FORBIDDEN",
// //       message: "لا تملك صلاحية الوصول إلى هذا المستودع.",
// //     });
// //   }
// // }

// // async function getAccessibleWarehouseIds(user: any): Promise<number[] | null> {
// //   if (isAdminUser(user)) return null;
// //   const assigned = await warehouseDb.listUserWarehouses(user.id);
// //   return assigned.map(warehouse => warehouse.id);
// // }

// // // معاينة التطوير تعرض بيانات حقيقية بلا تسجيل دخول، لذلك تقتصر على
// // // الاتصال المحلي (loopback) في غير بيئة الإنتاج، أو تفعيل صريح بالبيئة.
// // function assertPreviewAllowed(ctx: { req: any }) {
// //   if (process.env.NODE_ENV === "production")
// //     throw new TRPCError({ code: "FORBIDDEN" });
// //   if (process.env.ALLOW_DEV_PREVIEW === "true") return;
// //   const ip = String(
// //     ctx.req?.ip || ctx.req?.socket?.remoteAddress || ""
// //   ).replace(/^::ffff:/, "");
// //   if (!["127.0.0.1", "::1", "localhost"].includes(ip))
// //     throw new TRPCError({
// //       code: "FORBIDDEN",
// //       message:
// //         "معاينة التطوير متاحة من الجهاز المحلي فقط. فعّل ALLOW_DEV_PREVIEW=true صراحة إذا كنت تعرف ما تفعل.",
// //     });
// // }

// // export const appRouter = router({
// //   system: systemRouter,
// //   auth: router({
// //     me: publicProcedure.query(opts => opts.ctx.user),
// //     assignedWarehouses: protectedProcedure.query(({ ctx }) =>
// //       warehouseDb.listUserWarehouses(ctx.user.id)
// //     ),
// //     loginWarehouses: publicProcedure.query(async () => {
// //       const warehouses = await warehouseDb.listWarehouses("", 500);
// //       return warehouses.filter(warehouse => warehouse.isActive);
// //     }),
// //     logout: publicProcedure.mutation(({ ctx }) => {
// //       ctx.res.clearCookie(COOKIE_NAME, {
// //         ...getSessionCookieOptions(ctx.req),
// //         maxAge: -1,
// //       });
// //       return { success: true } as const;
// //     }),
// //     passwordLogin: publicProcedure
// //       .input(
// //         z.object({
// //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// //           password: z.string().min(1).max(128),
// //           warehouseId: z.number().int().positive(),
// //         })
// //       )
// //       .mutation(async ({ ctx, input }) => {
// //         const username = normalizeUsername(input.username);
// //         const clientIp = ctx.req.ip || ctx.req.socket.remoteAddress || "unknown";
// //         const rateLimitKey = `${clientIp}:${username}`;
// //         if (isLocalLoginBlocked(rateLimitKey))
// //           throw new TRPCError({
// //             code: "TOO_MANY_REQUESTS",
// //             message: "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا.",
// //           });

// //         const credential = await warehouseDb.getUserCredentialByUsername(username);
// //         const validPassword = await verifyLocalPassword(
// //           input.password,
// //           credential?.passwordHash
// //         );
// //         if (!credential || !validPassword) {
// //           const blocked = recordLocalLoginFailure(rateLimitKey);
// //           throw new TRPCError({
// //             code: blocked ? "TOO_MANY_REQUESTS" : "UNAUTHORIZED",
// //             message: blocked
// //               ? "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا."
// //               : "اسم المستخدم أو كلمة المرور غير صحيحة.",
// //           });
// //         }

// //         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
// //         if (!warehouse || !warehouse.isActive)
// //           throw new TRPCError({
// //             code: "BAD_REQUEST",
// //             message: "المستودع المحدد غير موجود أو غير نشط.",
// //           });
// //         const assignedWarehouses = await warehouseDb.listUserWarehouses(credential.id);
// //         if (
// //           credential.role !== "admin" &&
// //           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
// //         )
// //           throw new TRPCError({
// //             code: "FORBIDDEN",
// //             message: "لا يملك هذا الحساب صلاحية الدخول إلى المستودع المحدد.",
// //           });

// //         clearLocalLoginFailures(rateLimitKey);
// //         const sessionToken = await sdk.createSessionToken(credential.openId, {
// //           name: credential.name ?? credential.username ?? `Local user ${credential.id}`,
// //           warehouseId: warehouse.id,
// //           warehouseName: warehouse.name,
// //           authVersion: credential.authVersion,
// //         });
// //         ctx.res.cookie(
// //           COOKIE_NAME,
// //           sessionToken,
// //           getSessionCookieOptions(ctx.req)
// //         );
// //         await warehouseDb.touchUserLastSignedIn(credential.openId);
// //         return {
// //           success: true as const,
// //           user: {
// //             id: credential.id,
// //             name: credential.name,
// //             role: credential.role,
// //             warehouseId: warehouse.id,
// //             warehouseName: warehouse.name,
// //           },
// //         };
// //       }),
// //     localLogin: publicProcedure
// //       .input(
// //         z.object({
// //           userId: z.number().int().positive(),
// //           password: z.string().min(1).max(256),
// //           warehouseId: z.number().int().positive(),
// //         })
// //       )
// //       .mutation(async ({ ctx, input }) => {
// //         if (!ENV.localDevLoginEnabled)
// //           throw new TRPCError({
// //             code: "FORBIDDEN",
// //             message:
// //               "الدخول المحلي غير مفعّل. شغّل المشروع عبر pnpm dev وأضف LOCAL_DEV_LOGIN_ENABLED=true إلى ملف .env.",
// //           });
// //         if (
// //           !ENV.localDevLoginPassword ||
// //           input.password !== ENV.localDevLoginPassword
// //         )
// //           throw new TRPCError({
// //             code: "UNAUTHORIZED",
// //             message: "كلمة مرور الدخول المحلي غير صحيحة.",
// //           });
// //         const user = await warehouseDb.getUserById(input.userId);
// //         if (!user)
// //           throw new TRPCError({
// //             code: "NOT_FOUND",
// //             message: `لم يُعثر على المستخدم المحلي رقم ${input.userId} في قاعدة البيانات.`,
// //           });
// //         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
// //         if (!warehouse || !warehouse.isActive)
// //           throw new TRPCError({
// //             code: "BAD_REQUEST",
// //             message: "المستودع المحدد غير موجود أو غير نشط.",
// //           });
// //         const assignedWarehouses = await warehouseDb.listUserWarehouses(user.id);
// //         if (
// //           !isAdminUser(user) &&
// //           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
// //         )
// //           throw new TRPCError({
// //             code: "FORBIDDEN",
// //             message:
// //               "هذا المستخدم غير مسند إلى المستودع المحدد. اطلب من المدير إسناده أولاً.",
// //           });
// //         const sessionToken = await sdk.createSessionToken(user.openId, {
// //           name: user.name ?? `Local user ${user.id}`,
// //           warehouseId: warehouse.id,
// //           warehouseName: warehouse.name,
// //           authVersion: user.authVersion,
// //         });
// //         ctx.res.cookie(
// //           COOKIE_NAME,
// //           sessionToken,
// //           getSessionCookieOptions(ctx.req)
// //         );
// //         return {
// //           success: true,
// //           user: {
// //             id: user.id,
// //             name: user.name,
// //             role: user.role,
// //             warehouseId: warehouse.id,
// //             warehouseName: warehouse.name,
// //           },
// //         } as const;
// //       }),
// //   }),
// //   users: router({
// //     list: administratorProcedure.query(() => warehouseDb.listUsers()),
// //     previewList: publicProcedure.query(({ ctx }) => {
// //       assertPreviewAllowed(ctx);
// //       return warehouseDb.listUsers();
// //     }),
// //     updateAccess: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().nonnegative(),
// //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// //           password: z.preprocess(
// //             value => (value === "" ? undefined : value),
// //             z.string().min(12).max(128).optional()
// //           ),
// //           role: z.enum(userRoles),
// //           warehouseIds: z.array(z.number().int().positive()).max(500),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateUserAccess({ ...input, actorId: ctx.user.id })
// //       ),
// //     create: administratorProcedure
// //       .input(
// //         z.object({
// //           name: z.string().trim().min(2).max(160),
// //           email: z.string().trim().email().optional().or(z.literal("")),
// //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// //           password: z.string().min(12).max(128),
// //           role: z.enum(userRoles),
// //           warehouseIds: z.array(z.number().int().positive()).max(500),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createLocalUser({ ...input, actorId: ctx.user.id })
// //       ),
// //   }),
// //   adminAudit: router({
// //     list: administratorProcedure
// //       .input(
// //         z
// //           .object({ limit: z.number().int().min(1).max(500).optional() })
// //           .optional()
// //       )
// //       .query(({ input }) => warehouseDb.listAdminAuditLogs(input?.limit)),
// //     previewList: publicProcedure
// //       .input(
// //         z
// //           .object({ limit: z.number().int().min(1).max(500).optional() })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listAdminAuditLogs(input?.limit);
// //       }),
// //   }),
// //   warehouse: router({
// //     dashboard: protectedProcedure.query(async ({ ctx }) =>
// //       warehouseDb.getWarehouseDashboard(
// //         await getAccessibleWarehouseIds(ctx.user)
// //       )
// //     ),
// //     previewDashboard: publicProcedure.query(({ ctx }) => {
// //       assertPreviewAllowed(ctx);
// //       return warehouseDb.getWarehouseDashboard();
// //     }),
// //     importStatus: administratorProcedure.query(() => ({ permitted: true })),
// //     memoReviewAccess: reviewerProcedure.query(() => ({ permitted: true })),
// //     memoEntryAccess: dataEntryProcedure.query(() => ({ permitted: true })),
// //     stockAccess: warehouseKeeperProcedure.query(() => ({ permitted: true })),
// //     alerts: protectedProcedure.query(async ({ ctx }) =>
// //       getAlerts(await getAccessibleWarehouseIds(ctx.user))
// //     ),
// //     backupStatus: administratorProcedure.query(async () => {
// //       const db = await warehouseDb.getDb();
// //       const lastBackupAt = await getLastBackupAt(db);
// //       return { lastBackupAt, overdue: isBackupOverdue(lastBackupAt) };
// //     }),
// //   }),
// //   entities: router({
// //     overview: protectedProcedure.query(async ({ ctx }) => {
// //       const overview = await warehouseDb.getEntitiesOverview();
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       return allowed === null
// //         ? overview
// //         : {
// //             ...overview,
// //             warehouses: overview.warehouses.filter(row =>
// //               allowed.includes(row.id)
// //             ),
// //           };
// //     }),
// //     previewOverview: publicProcedure.query(({ ctx }) => {
// //       assertPreviewAllowed(ctx);
// //       return warehouseDb.getEntitiesOverview();
// //     }),
// //     listWarehouses: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(500).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listWarehouses(input?.search, input?.limit);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.id));
// //       }),
// //     previewListWarehouses: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(500).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listWarehouses(input?.search, input?.limit);
// //       }),
// //     listParties: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(5000).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ input }) =>
// //         warehouseDb.listParties(input?.search, input?.limit ?? 5000)
// //       ),
// //     previewListParties: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(5000).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listParties(input?.search, input?.limit ?? 5000);
// //       }),
// //     createWarehouse: administratorProcedure
// //       .input(
// //         z.object({
// //           code: z.string().trim().min(1).max(64),
// //           name: z.string().trim().min(1).max(255),
// //           // kind: z.enum(["central", "branch", "storage"]),
// //           kind: z.enum(["central", "branch", "storage"]).nullable(),
// //           notes: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createWarehouse(input, ctx.user.id)
// //       ),
// //     updateWarehouse: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().positive(),
// //           code: z.string().trim().min(1).max(64),
// //           name: z.string().trim().min(1).max(255),
// //           // kind: z.enum(["central", "branch", "storage"]),
// //           kind: z.enum(["central", "branch", "storage"]).nullable(),
// //           notes: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateWarehouse(input.id, input, ctx.user.id)
// //       ),
// //     deactivateWarehouse: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deactivateWarehouse(input.id, ctx.user.id)
// //       ),
// //     deleteWarehouse: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deleteWarehouse(input.id, ctx.user.id)
// //       ),
// //     createParty: administratorProcedure
// //       .input(
// //         z.object({
// //           legacyNumber: z.string().trim().max(64).optional(),
// //           name: z.string().trim().min(1).max(255),
// //           type: z.enum(["supplier", "recipient", "both", "internal"]),
// //           phone: z.string().trim().max(64).optional(),
// //           address: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createParty(input, ctx.user.id)
// //       ),
// //     updateParty: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().positive(),
// //           legacyNumber: z.string().trim().max(64).optional(),
// //           name: z.string().trim().min(1).max(255),
// //           type: z.enum(["supplier", "recipient", "both", "internal"]),
// //           phone: z.string().trim().max(64).optional(),
// //           address: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateParty(input.id, input, ctx.user.id)
// //       ),
// //     deactivateParty: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deactivateParty(input.id, ctx.user.id)
// //       ),
// //     listColleges: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(500).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ input }) =>
// //         warehouseDb.listColleges(input?.search, input?.limit)
// //       ),
// //     previewListColleges: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(500).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listColleges(input?.search, input?.limit);
// //       }),
// //     createCollege: administratorProcedure
// //       .input(
// //         z.object({
// //           code: z.string().trim().max(64).optional(),
// //           name: z.string().trim().min(1).max(255),
// //           notes: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createCollege(input, ctx.user.id)
// //       ),
// //     updateCollege: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().positive(),
// //           code: z.string().trim().max(64).optional(),
// //           name: z.string().trim().min(1).max(255),
// //           notes: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateCollege(input.id, input, ctx.user.id)
// //       ),
// //     deactivateCollege: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deactivateCollege(input.id, ctx.user.id)
// //       ),
// //   }),
// //   memos: router({
// //     list: protectedProcedure
// //       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listMemos(input.type);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// //       }),
// //     previewList: publicProcedure
// //       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listMemos(input.type);
// //       }),
// //     nextSerialNumber: protectedProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           classification: z.enum([
// //             "purchase",
// //             "adjustment",
// //             "transfer",
// //             "return",
// //           ]),
// //           folderNumber: z.string().trim().max(64).optional(),
// //         })
// //       )
// //       .query(({ input }) =>
// //         warehouseDb.getNextMemoSerialNumber(
// //           input.type,
// //           input.classification,
// //           input.folderNumber
// //         )
// //       ),
// //     previewNextSerialNumber: publicProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           classification: z.enum([
// //             "purchase",
// //             "adjustment",
// //             "transfer",
// //             "return",
// //           ]),
// //           folderNumber: z.string().trim().max(64).optional(),
// //         })
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getNextMemoSerialNumber(
// //           input.type,
// //           input.classification,
// //           input.folderNumber
// //         );
// //       }),
// //     nextMemoId: protectedProcedure.query(() => warehouseDb.getNextMemoId()),
// //     previewNextMemoId: publicProcedure.query(({ ctx }) => {
// //       assertPreviewAllowed(ctx);
// //       return warehouseDb.getNextMemoId();
// //     }),
// //     create: dataEntryProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           classification: z.enum([
// //             "purchase",
// //             "adjustment",
// //             "transfer",
// //             "return",
// //           ]),
// //           memoNumber: z.string().trim().min(1).max(64),
// //           warehouseId: z.number().int().positive(),
// //           partyId: z.number().int().positive().optional(),
// //           folderNumber: z.string().trim().max(64).optional(),
// //           orderNumber: z.string().trim().max(128).optional(),
// //           orderDate: z.date().optional(),
// //           invoiceNumber: z.string().trim().max(128).optional(),
// //           invoiceDate: z.date().optional(),
// //           referenceNumber: z.string().trim().max(128).optional(),
// //           memoDate: z.date(),
// //           notes: z.string().trim().max(5000).optional(),
// //           items: z
// //             .array(
// //               z.object({
// //                 materialId: z.number().int().positive(),
// //                 quantity: z.number().positive(),
// //                 unitPrice: z.number().min(0).optional(),
// //                 notes: z.string().trim().max(2000).optional(),
// //               })
// //             )
// //             .min(1),
// //         })
// //       )
// //       .mutation(async ({ ctx, input }) => {
// //         let warehouseId = input.warehouseId;
// //         if (ctx.user.role !== "admin") {
// //           const assigned = await warehouseDb.listUserWarehouses(ctx.user.id);
// //           const sessionWarehouseId = (ctx.user as { warehouseId?: number | null }).warehouseId;
// //           const assignedWarehouseId =
// //             sessionWarehouseId && assigned.some(row => row.id === sessionWarehouseId)
// //               ? sessionWarehouseId
// //               : assigned.length === 1
// //                 ? assigned[0].id
// //                 : null;
// //           if (!assignedWarehouseId) {
// //             throw new TRPCError({
// //               code: "FORBIDDEN",
// //               message: "لا يوجد مستودع واحد مسند إلى حسابك. اطلب من المدير إسناد المستودع.",
// //             });
// //           }
// //           if (input.warehouseId !== assignedWarehouseId) {
// //             throw new TRPCError({
// //               code: "FORBIDDEN",
// //               message: "لا يمكنك إنشاء مذكرة على مستودع غير مستودعك المسند.",
// //             });
// //           }
// //           warehouseId = assignedWarehouseId;
// //         }
// //         await assertWarehouseAccess(ctx.user, warehouseId);
// //         return warehouseDb.createMemo({
// //           ...input,
// //           warehouseId,
// //           createdBy: ctx.user.id,
// //         });
// //       }),
// //     details: protectedProcedure
// //       .input(z.object({ id: z.number().int().nonnegative() }))
// //       .query(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.id);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return memo;
// //       }),
// //     detailsByNumber: protectedProcedure
// //       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
// //       .query(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetailsByNumber(input.memoNumber);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return memo;
// //       }),
// //     update: dataEntryProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().nonnegative(),
// //           classification: z.enum([
// //             "purchase",
// //             "adjustment",
// //             "transfer",
// //             "return",
// //           ]),
// //           memoNumber: z.string().trim().min(1).max(64),
// //           warehouseId: z.number().int().positive(),
// //           partyId: z.number().int().positive().optional(),
// //           folderNumber: z.string().trim().max(64).optional(),
// //           orderNumber: z.string().trim().max(128).optional(),
// //           orderDate: z.date().optional(),
// //           invoiceNumber: z.string().trim().max(128).optional(),
// //           invoiceDate: z.date().optional(),
// //           referenceNumber: z.string().trim().max(128).optional(),
// //           memoDate: z.date(),
// //           notes: z.string().trim().max(5000).optional(),
// //           items: z
// //             .array(
// //               z.object({
// //                 materialId: z.number().int().positive(),
// //                 quantity: z.number().positive(),
// //                 unitPrice: z.number().min(0).optional(),
// //                 notes: z.string().trim().max(2000).optional(),
// //               })
// //             )
// //             .min(1),
// //         })
// //       )
// //       .mutation(async ({ ctx, input }) => {
// //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// //         const existing = await warehouseDb.getMemoDetails(input.id);
// //         await assertWarehouseAccess(ctx.user, existing.warehouseId);
// //         // أمين السر (warehouse_keeper): شهر تقويمي واحد من إنشاء المذكرة فقط.
// //         // admin وdata_entry بلا حدّ؛ reviewer وuser ممنوعان أصلًا من هذا الإجراء.
// //         if (!canEditMemo(ctx.user.role, existing.createdAt)) {
// //           throw new TRPCError({
// //             code: "FORBIDDEN",
// //             message:
// //               "انتهت مهلة تعديل هذه المذكرة لأمين السر (شهر واحد من تاريخ إنشائها). يمكن للإدارة أو إدخال البيانات إجراء التعديل.",
// //           });
// //         }
// //         return warehouseDb.updateMemo({ ...input, updatedBy: ctx.user.id });
// //       }),
// //     previewDetails: publicProcedure
// //       .input(z.object({ id: z.number().int().nonnegative() }))
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMemoDetails(input.id);
// //       }),
// //     previewDetailsByNumber: publicProcedure
// //       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMemoDetailsByNumber(input.memoNumber);
// //       }),
// //     cancel: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.id);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return warehouseDb.cancelMemo(input.id, ctx.user.id);
// //       }),
// //     approve: reviewerProcedure
// //       .input(z.object({ id: z.number().int().nonnegative() }))
// //       .mutation(() => {
// //         throw new TRPCError({
// //           code: "BAD_REQUEST",
// //           message: "لم يعد هناك اعتماد منفصل؛ يتم التحقق وترحيل المخزون عند إنشاء المذكرة.",
// //         });
// //       }),
// //     delete: dataEntryProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.id);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return warehouseDb.deleteMemo(input.id, ctx.user.id, ctx.user.role);
// //       }),
// //   }),
// //   finance: router({
// //     entries: protectedProcedure.query(async ({ ctx }) => {
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       return warehouseDb.listFinancialEntries(allowed);
// //     }),
// //     reconciliationSummary: protectedProcedure.query(async ({ ctx }) => {
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       return warehouseDb.listFinanceReconciliationSummary(allowed);
// //     }),
// //     coordinationIncoming: protectedProcedure.query(async ({ ctx }) => {
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       return warehouseDb.listCoordinationIncoming(allowed);
// //     }),
// //     reconcileAll: reviewerProcedure.mutation(async ({ ctx }) => {
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       const memos = [
// //         ...(await warehouseDb.listMemos("inbound")),
// //         ...(await warehouseDb.listMemos("outbound")),
// //       ].filter(memo => memo.status !== "cancelled" && (allowed === null || allowed.includes(memo.warehouseId)));
// //       let matched = 0;
// //       let mismatch = 0;
// //       let notFound = 0;
// //       for (const memo of memos) {
// //         const result = await warehouseDb.reconcileMemo(memo.id, ctx.user.id);
// //         if (result.status === "matched") matched += 1;
// //         else if (result.status === "mismatch") mismatch += 1;
// //         else if (result.status === "not_found") notFound += 1;
// //       }
// //       return { total: memos.length, matched, mismatch, notFound };
// //     }),
// //     validateImport: administratorProcedure
// //       .input(z.object({
// //         base64: z.string().min(1).max(40_000_000),
// //         filename: z.string().trim().max(255).optional(),
// //       }))
// //       .mutation(({ input }) => validateFinancialWorkbook(input.base64, input.filename)),
// //     commitImport: administratorProcedure
// //       .input(z.object({
// //         base64: z.string().min(1).max(40_000_000),
// //         filename: z.string().trim().min(1).max(255),
// //       }))
// //       .mutation(({ ctx, input }) =>
// //         commitFinancialWorkbook({ ...input, createdBy: ctx.user.id })
// //       ),
// //     reconciliation: protectedProcedure
// //       .input(z.object({ memoId: z.number().int().nonnegative() }))
// //       .query(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.memoId);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return warehouseDb.getMemoReconciliation(input.memoId);
// //       }),
// //     reconcile: reviewerProcedure
// //       .input(z.object({ memoId: z.number().int().nonnegative() }))
// //       .mutation(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.memoId);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return warehouseDb.reconcileMemo(input.memoId, ctx.user.id);
// //       }),
// //   }),
// //   statistics: router({
// //     dashboard: warehouseKeeperProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) =>
// //         warehouseDb.getWarehouseStatistics({
// //           ...(input ?? {}),
// //           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
// //         })
// //       ),
// //     previewDashboard: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getWarehouseStatistics(input ?? {});
// //       }),
// //     deliveredQuantity: warehouseKeeperProcedure
// //       .input(
// //         z
// //           .object({
// //             partyId: z.number().int().positive().optional(),
// //             materialId: z.number().int().positive().optional(),
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) =>
// //         warehouseDb.getDeliveredQuantityStatistics({
// //           ...(input ?? {}),
// //           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
// //         })
// //       ),
// //     previewDeliveredQuantity: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             partyId: z.number().int().positive().optional(),
// //             materialId: z.number().int().positive().optional(),
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getDeliveredQuantityStatistics(input ?? {});
// //       }),
// //     materialWarehouseBalance: warehouseKeeperProcedure
// //       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
// //       .query(async ({ ctx, input }) => {
// //         if (input.warehouseId) await assertWarehouseAccess(ctx.user, input.warehouseId);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return warehouseDb.getMaterialWarehouseBalance({ ...input, allowedWarehouseIds: allowed });
// //       }),
// //     previewMaterialWarehouseBalance: publicProcedure
// //       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
// //       .query(async ({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMaterialWarehouseBalance(input);
// //       }),
// //     materialWarehouseCostEstimate: warehouseKeeperProcedure
// //       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
// //       .query(async ({ ctx, input }) => {
// //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// //         return warehouseDb.getMaterialWarehouseCostEstimate(input);
// //       }),
// //     previewMaterialWarehouseCostEstimate: publicProcedure
// //       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
// //       .query(async ({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMaterialWarehouseCostEstimate(input);
// //       }),
// //   }),
// //   reports: router({
// //     journalLines: protectedProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           fromDate: z.date().optional(),
// //           toDate: z.date().optional(),
// //         })
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listJournalLines(input);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// //       }),
// //     previewJournalLines: publicProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           fromDate: z.date().optional(),
// //           toDate: z.date().optional(),
// //         })
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listJournalLines(input);
// //       }),
// //   }),
// //   inventory: router({
// //     countMaterials: warehouseKeeperProcedure
// //       .query(async ({ ctx }) => {
// //         const warehouseId = ctx.user.warehouseId;
// //         if (!warehouseId) {
// //           throw new TRPCError({ code: "BAD_REQUEST", message: "لا يوجد مستودع محدد في جلسة المستخدم الحالية." });
// //         }
// //         await assertWarehouseAccess(ctx.user, warehouseId);
// //         return inventoryCountDb.listInventoryCountMaterials(warehouseId);
// //       }),
// //     counts: warehouseKeeperProcedure.query(async ({ ctx }) =>
// //       ctx.user.warehouseId
// //         ? inventoryCountDb.listInventoryCounts([ctx.user.warehouseId])
// //         : inventoryCountDb.listInventoryCounts([])
// //     ),
// //     createCount: warehouseKeeperProcedure
// //       .input(z.object({
// //         countDate: z.coerce.date(),
// //         items: z.array(z.object({
// //           materialId: z.number().int().positive(),
// //           actualQuantity: z.string().regex(/^\d+(\.\d{1,3})?$/),
// //           notes: z.string().trim().max(2000).optional(),
// //         })).min(1),
// //       }))
// //       .mutation(async ({ ctx, input }) => {
// //         const warehouseId = ctx.user.warehouseId;
// //         if (!warehouseId) {
// //           throw new TRPCError({ code: "BAD_REQUEST", message: "لا يوجد مستودع محدد في جلسة المستخدم الحالية." });
// //         }
// //         await assertWarehouseAccess(ctx.user, warehouseId);
// //         return inventoryCountDb.createInventoryCount({ ...input, warehouseId, createdBy: ctx.user.id });
// //       }),
// //     submitCount: warehouseKeeperProcedure
// //       .input(z.object({ countId: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) => inventoryCountDb.submitInventoryCount(input.countId, ctx.user.id)),
// //     approveCount: reviewerProcedure
// //       .input(z.object({ countId: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) => inventoryCountDb.approveInventoryCount(input.countId, ctx.user.id)),
// //     listBalances: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //             search: z.string().trim().max(160).optional(),
// //             limit: z.number().int().min(1).max(100).optional(),
// //             offset: z.number().int().min(0).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listInventoryBalancePage(input);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : { ...rows, rows: rows.rows.filter(row => allowed.includes(row.warehouseId)) };
// //       }),
// //     previewBalances: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //             search: z.string().trim().max(160).optional(),
// //             limit: z.number().int().min(1).max(100).optional(),
// //             offset: z.number().int().min(0).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listInventoryBalancePage(input);
// //       }),
// //     reportBalances: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //             search: z.string().trim().max(160).optional(),
// //             onlyMoved: z.boolean().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listInventoryBalances(input);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// //       }),
// //     previewReportBalances: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //             search: z.string().trim().max(160).optional(),
// //             onlyMoved: z.boolean().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listInventoryBalances(input);
// //       }),
// //     materialCard: protectedProcedure
// //       .input(
// //         z.object({
// //           materialId: z.number().int().positive(),
// //           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
// //           warehouseId: z.number().int().positive().optional(),
// //           partyId: z.number().int().positive().nullable().optional(),
// //         })
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const allowedWarehouseIds = await getAccessibleWarehouseIds(ctx.user);
// //         if (input.warehouseId !== undefined) {
// //           await assertWarehouseAccess(ctx.user, input.warehouseId);
// //           return warehouseDb.getMaterialCard({ ...input, warehouseIds: [input.warehouseId] });
// //         }
// //         if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
// //           throw new TRPCError({ code: "FORBIDDEN", message: "لا يوجد مستودع مسند إليك لعرض بطاقة المادة." });
// //         return warehouseDb.getMaterialCard({ ...input, warehouseIds: allowedWarehouseIds ?? undefined });
// //       }),
// //     previewMaterialCard: publicProcedure
// //       .input(
// //         z.object({
// //           materialId: z.number().int().positive(),
// //           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
// //           warehouseId: z.number().int().positive().optional(),
// //           partyId: z.number().int().positive().nullable().optional(),
// //         })
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMaterialCard(input);
// //       }),
// //   }),
// //   imports: router({
// //     validate: administratorProcedure
// //       .input(
// //         z.object({
// //           category: z.enum(importCategories),
// //           base64: z.string().min(1).max(40_000_000),
// //         })
// //       )
// //       .mutation(({ input }) => validateWorkbook(input.category, input.base64)),
// //     validateMemos: administratorProcedure
// //       .input(
// //         z.object({
// //           headerBase64: z.string().min(1).max(40_000_000),
// //           itemBase64: z.string().min(1).max(40_000_000),
// //         })
// //       )
// //       .mutation(({ input }) =>
// //         validateMemoWorkbooks(input.headerBase64, input.itemBase64)
// //       ),
// //     commit: administratorProcedure
// //       .input(
// //         z.object({
// //           category: z.enum(importCategories),
// //           base64: z.string().min(1).max(40_000_000),
// //           filename: z.string().trim().min(1).max(255),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         commitCumulativeImport({ ...input, createdBy: ctx.user.id })
// //       ),
// //     previewSql: administratorProcedure
// //       .input(z.object({ base64: z.string().min(1).max(40_000_000) }))
// //       .mutation(({ input }) => previewSqlImport(input.base64)),
// //     commitSql: administratorProcedure
// //       .input(
// //         z.object({
// //           base64: z.string().min(1).max(40_000_000),
// //           filename: z.string().trim().min(1).max(255),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         commitSqlImport({ ...input, createdBy: ctx.user.id })
// //       ),
// //     commitMemos: administratorProcedure
// //       .input(
// //         z.object({
// //           headerBase64: z.string().min(1).max(40_000_000),
// //           itemBase64: z.string().min(1).max(40_000_000),
// //           headerFilename: z.string().trim().min(1).max(255),
// //           itemFilename: z.string().trim().min(1).max(255),
// //           source: z.enum(["SRC", "CST"]),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         commitLinkedMemoImport({ ...input, createdBy: ctx.user.id })
// //       ),
// //   }),
// //   materials: router({
// //     page: protectedProcedure
// //       .input(z.object({
// //         search: z.string().max(160).optional(),
// //         page: z.number().int().min(1).optional(),
// //         pageSize: z.number().int().min(1).max(100).optional(),
// //       }).optional())
// //       .query(({ input }) =>
// //         warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20)
// //       ),
// //     previewPage: publicProcedure
// //       .input(z.object({
// //         search: z.string().max(160).optional(),
// //         page: z.number().int().min(1).optional(),
// //         pageSize: z.number().int().min(1).max(100).optional(),
// //       }).optional())
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20);
// //       }),
// //     list: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(5000).optional(),
// //             warehouseId: z.number().int().positive().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) => {
// //         if (input?.warehouseId)
// //           await assertWarehouseAccess(ctx.user, input.warehouseId);
// //         return warehouseDb.listMaterials(
// //           input?.search,
// //           input?.limit ?? 5000,
// //           input?.warehouseId,
// //           await getAccessibleWarehouseIds(ctx.user)
// //         );
// //       }),
// //     previewList: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(5000).optional(),
// //             warehouseId: z.number().int().positive().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listMaterials(
// //           input?.search,
// //           input?.limit ?? 5000,
// //           input?.warehouseId
// //         );
// //       }),
// //     create: administratorProcedure
// //       .input(
// //         z.object({
// //           code: z.string().trim().min(1).max(64),
// //           name: z.string().trim().min(1).max(500),
// //           description: z.string().trim().max(5000).optional(),
// //           unit: z.string().trim().min(1).max(64),
// //           barcode: z.string().trim().max(128).optional(),
// //           minimumStock: z.number().min(0).max(999999999),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createMaterial(input, ctx.user.id)
// //       ),
// //     update: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().positive(),
// //           code: z.string().trim().min(1).max(64),
// //           name: z.string().trim().min(1).max(500),
// //           description: z.string().trim().max(5000).optional(),
// //           unit: z.string().trim().min(1).max(64),
// //           barcode: z.string().trim().max(128).optional(),
// //           minimumStock: z.number().min(0).max(999999999),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateMaterial(input.id, input, ctx.user.id)
// //       ),
// //     deactivate: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deactivateMaterial(input.id, ctx.user.id)
// //       ),
// //     delete: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deleteMaterial(input.id, ctx.user.id)
// //       ),
// //   }),
// // });

// // export type AppRouter = typeof appRouter;





// import { TRPCError } from "@trpc/server";
// import { COOKIE_NAME } from "@shared/const";
// import { canEditMemo } from "@shared/memoEditWindow";
// import { z } from "zod";
// import { userRoles, WarehouseRole } from "../drizzle/schema";
// import * as warehouseDb from "./db";
// import {
//   commitCumulativeImport,
//   commitLinkedMemoImport,
// } from "./cumulativeImport";
// import {
//   importCategories,
//   validateMemoWorkbooks,
//   validateWorkbook,
// } from "./importValidator";
// import {
//   commitFinancialWorkbook,
//   validateFinancialWorkbook,
// } from "./financialImport";
// import { getSessionCookieOptions } from "./_core/cookies";
// import { ENV } from "./_core/env";
// import { sdk } from "./_core/sdk";
// import {
//   clearLocalLoginFailures,
//   isValidUsername,
//   isLocalLoginBlocked,
//   normalizeUsername,
//   recordLocalLoginFailure,
//   verifyLocalPassword,
// } from "./localAuth";
// import { systemRouter } from "./_core/systemRouter";
// import { getAlerts } from "./alerts";
// import { getLastBackupAt, isBackupOverdue } from "./backup";
// import { commitSqlImport, previewSqlImport } from "./sqlImport";
// import * as inventoryCountDb from "./inventoryCounts";
// import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

// const withRoles = (...roles: WarehouseRole[]) =>
//   protectedProcedure.use(({ ctx, next }) => {
//     const currentRole = String(ctx.user?.role ?? "").trim().toLowerCase();
//     const allowedRoles = roles.map(role => String(role).trim().toLowerCase());
//     // المدير يمتلك كل صلاحيات النظام، حتى لو أضيف إجراء جديد إلى دور محدد لاحقاً.
//     if (!ctx.user || (currentRole !== "admin" && !allowedRoles.includes(currentRole))) {
//       throw new TRPCError({
//         code: "FORBIDDEN",
//         message: "لا تملك الصلاحية المطلوبة لتنفيذ هذه العملية.",
//       });
//     }
//     return next();
//   });

// export const warehouseKeeperProcedure = withRoles("warehouse_keeper", "reviewer", "admin");
// export const dataEntryProcedure = withRoles(
//   "data_entry",
//   "warehouse_keeper",
//   "admin"
// );
// export const reviewerProcedure = withRoles("reviewer", "admin");
// export const administratorProcedure = withRoles("admin");

// // توحيد فحص دور المدير في كل المسارات، خصوصاً بعد بقاء جلسة قديمة في المتصفح.
// const isAdminUser = (user: { role: WarehouseRole }) =>
//   String(user.role).trim().toLowerCase() === "admin";

// async function assertWarehouseAccess(user: { id: number; role: WarehouseRole }, warehouseId: number) {
//   if (isAdminUser(user)) return;
//   const assigned = await warehouseDb.listUserWarehouses(user.id);
//   if (!assigned.some(warehouse => warehouse.id === warehouseId)) {
//     throw new TRPCError({
//       code: "FORBIDDEN",
//       message: "لا تملك صلاحية الوصول إلى هذا المستودع.",
//     });
//   }
// }

// async function getAccessibleWarehouseIds(user: any): Promise<number[] | null> {
//   if (isAdminUser(user)) return null;
//   const assigned = await warehouseDb.listUserWarehouses(user.id);
//   return assigned.map(warehouse => warehouse.id);
// }

// // معاينة التطوير تعرض بيانات حقيقية بلا تسجيل دخول، لذلك تقتصر على
// // الاتصال المحلي (loopback) في غير بيئة الإنتاج، أو تفعيل صريح بالبيئة.
// function assertPreviewAllowed(ctx: { req: any }) {
//   if (process.env.NODE_ENV === "production")
//     throw new TRPCError({ code: "FORBIDDEN" });
//   if (process.env.ALLOW_DEV_PREVIEW === "true") return;
//   const ip = String(
//     ctx.req?.ip || ctx.req?.socket?.remoteAddress || ""
//   ).replace(/^::ffff:/, "");
//   if (!["127.0.0.1", "::1", "localhost"].includes(ip))
//     throw new TRPCError({
//       code: "FORBIDDEN",
//       message:
//         "معاينة التطوير متاحة من الجهاز المحلي فقط. فعّل ALLOW_DEV_PREVIEW=true صراحة إذا كنت تعرف ما تفعل.",
//     });
// }

// export const appRouter = router({
//   system: systemRouter,
//   auth: router({
//     me: publicProcedure.query(opts => opts.ctx.user),
//     assignedWarehouses: protectedProcedure.query(({ ctx }) =>
//       warehouseDb.listUserWarehouses(ctx.user.id)
//     ),
//     loginWarehouses: publicProcedure.query(async () => {
//       const warehouses = await warehouseDb.listWarehouses("", 500);
//       return warehouses.filter(warehouse => warehouse.isActive);
//     }),
//     logout: publicProcedure.mutation(({ ctx }) => {
//       ctx.res.clearCookie(COOKIE_NAME, {
//         ...getSessionCookieOptions(ctx.req),
//         maxAge: -1,
//       });
//       return { success: true } as const;
//     }),
//     passwordLogin: publicProcedure
//       .input(
//         z.object({
//           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
//           password: z.string().min(1).max(128),
//           warehouseId: z.number().int().positive(),
//         })
//       )
//       .mutation(async ({ ctx, input }) => {
//         const username = normalizeUsername(input.username);
//         const clientIp = ctx.req.ip || ctx.req.socket.remoteAddress || "unknown";
//         const rateLimitKey = `${clientIp}:${username}`;
//         if (isLocalLoginBlocked(rateLimitKey))
//           throw new TRPCError({
//             code: "TOO_MANY_REQUESTS",
//             message: "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا.",
//           });

//         const credential = await warehouseDb.getUserCredentialByUsername(username);
//         const validPassword = await verifyLocalPassword(
//           input.password,
//           credential?.passwordHash
//         );
//         if (!credential || !validPassword) {
//           const blocked = recordLocalLoginFailure(rateLimitKey);
//           throw new TRPCError({
//             code: blocked ? "TOO_MANY_REQUESTS" : "UNAUTHORIZED",
//             message: blocked
//               ? "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا."
//               : "اسم المستخدم أو كلمة المرور غير صحيحة.",
//           });
//         }

//         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
//         if (!warehouse || !warehouse.isActive)
//           throw new TRPCError({
//             code: "BAD_REQUEST",
//             message: "المستودع المحدد غير موجود أو غير نشط.",
//           });
//         const assignedWarehouses = await warehouseDb.listUserWarehouses(credential.id);
//         if (
//           credential.role !== "admin" &&
//           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
//         )
//           throw new TRPCError({
//             code: "FORBIDDEN",
//             message: "لا يملك هذا الحساب صلاحية الدخول إلى المستودع المحدد.",
//           });

//         clearLocalLoginFailures(rateLimitKey);
//         const sessionToken = await sdk.createSessionToken(credential.openId, {
//           name: credential.name ?? credential.username ?? `Local user ${credential.id}`,
//           warehouseId: warehouse.id,
//           warehouseName: warehouse.name,
//           authVersion: credential.authVersion,
//         });
//         ctx.res.cookie(
//           COOKIE_NAME,
//           sessionToken,
//           getSessionCookieOptions(ctx.req)
//         );
//         await warehouseDb.touchUserLastSignedIn(credential.openId);
//         return {
//           success: true as const,
//           user: {
//             id: credential.id,
//             name: credential.name,
//             role: credential.role,
//             warehouseId: warehouse.id,
//             warehouseName: warehouse.name,
//           },
//         };
//       }),
//     localLogin: publicProcedure
//       .input(
//         z.object({
//           userId: z.number().int().positive(),
//           password: z.string().min(1).max(256),
//           warehouseId: z.number().int().positive(),
//         })
//       )
//       .mutation(async ({ ctx, input }) => {
//         if (!ENV.localDevLoginEnabled)
//           throw new TRPCError({
//             code: "FORBIDDEN",
//             message:
//               "الدخول المحلي غير مفعّل. شغّل المشروع عبر pnpm dev وأضف LOCAL_DEV_LOGIN_ENABLED=true إلى ملف .env.",
//           });
//         if (
//           !ENV.localDevLoginPassword ||
//           input.password !== ENV.localDevLoginPassword
//         )
//           throw new TRPCError({
//             code: "UNAUTHORIZED",
//             message: "كلمة مرور الدخول المحلي غير صحيحة.",
//           });
//         const user = await warehouseDb.getUserById(input.userId);
//         if (!user)
//           throw new TRPCError({
//             code: "NOT_FOUND",
//             message: `لم يُعثر على المستخدم المحلي رقم ${input.userId} في قاعدة البيانات.`,
//           });
//         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
//         if (!warehouse || !warehouse.isActive)
//           throw new TRPCError({
//             code: "BAD_REQUEST",
//             message: "المستودع المحدد غير موجود أو غير نشط.",
//           });
//         const assignedWarehouses = await warehouseDb.listUserWarehouses(user.id);
//         if (
//           !isAdminUser(user) &&
//           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
//         )
//           throw new TRPCError({
//             code: "FORBIDDEN",
//             message:
//               "هذا المستخدم غير مسند إلى المستودع المحدد. اطلب من المدير إسناده أولاً.",
//           });
//         const sessionToken = await sdk.createSessionToken(user.openId, {
//           name: user.name ?? `Local user ${user.id}`,
//           warehouseId: warehouse.id,
//           warehouseName: warehouse.name,
//           authVersion: user.authVersion,
//         });
//         ctx.res.cookie(
//           COOKIE_NAME,
//           sessionToken,
//           getSessionCookieOptions(ctx.req)
//         );
//         return {
//           success: true,
//           user: {
//             id: user.id,
//             name: user.name,
//             role: user.role,
//             warehouseId: warehouse.id,
//             warehouseName: warehouse.name,
//           },
//         } as const;
//       }),
//   }),
//   users: router({
//     list: administratorProcedure.query(() => warehouseDb.listUsers()),
//     previewList: publicProcedure.query(({ ctx }) => {
//       assertPreviewAllowed(ctx);
//       return warehouseDb.listUsers();
//     }),
//     updateAccess: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().nonnegative(),
//           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
//           password: z.preprocess(
//             value => (value === "" ? undefined : value),
//             z.string().min(12).max(128).optional()
//           ),
//           role: z.enum(userRoles),
//           warehouseIds: z.array(z.number().int().positive()).max(500),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateUserAccess({ ...input, actorId: ctx.user.id })
//       ),
//     create: administratorProcedure
//       .input(
//         z.object({
//           name: z.string().trim().min(2).max(160),
//           email: z.string().trim().email().optional().or(z.literal("")),
//           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
//           password: z.string().min(12).max(128),
//           role: z.enum(userRoles),
//           warehouseIds: z.array(z.number().int().positive()).max(500),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createLocalUser({ ...input, actorId: ctx.user.id })
//       ),
//   }),
//   adminAudit: router({
//     list: administratorProcedure
//       .input(
//         z
//           .object({ limit: z.number().int().min(1).max(500).optional() })
//           .optional()
//       )
//       .query(({ input }) => warehouseDb.listAdminAuditLogs(input?.limit)),
//     previewList: publicProcedure
//       .input(
//         z
//           .object({ limit: z.number().int().min(1).max(500).optional() })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listAdminAuditLogs(input?.limit);
//       }),
//   }),
//   warehouse: router({
//     dashboard: protectedProcedure.query(async ({ ctx }) =>
//       warehouseDb.getWarehouseDashboard(
//         await getAccessibleWarehouseIds(ctx.user)
//       )
//     ),
//     previewDashboard: publicProcedure.query(({ ctx }) => {
//       assertPreviewAllowed(ctx);
//       return warehouseDb.getWarehouseDashboard();
//     }),
//     importStatus: administratorProcedure.query(() => ({ permitted: true })),
//     memoReviewAccess: reviewerProcedure.query(() => ({ permitted: true })),
//     memoEntryAccess: dataEntryProcedure.query(() => ({ permitted: true })),
//     stockAccess: warehouseKeeperProcedure.query(() => ({ permitted: true })),
//     alerts: protectedProcedure.query(async ({ ctx }) =>
//       getAlerts(await getAccessibleWarehouseIds(ctx.user))
//     ),
//     backupStatus: administratorProcedure.query(async () => {
//       const db = await warehouseDb.getDb();
//       const lastBackupAt = await getLastBackupAt(db);
//       return { lastBackupAt, overdue: isBackupOverdue(lastBackupAt) };
//     }),
//   }),
//   entities: router({
//     overview: protectedProcedure.query(async ({ ctx }) => {
//       const overview = await warehouseDb.getEntitiesOverview();
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       return allowed === null
//         ? overview
//         : {
//             ...overview,
//             warehouses: overview.warehouses.filter(row =>
//               allowed.includes(row.id)
//             ),
//           };
//     }),
//     previewOverview: publicProcedure.query(({ ctx }) => {
//       assertPreviewAllowed(ctx);
//       return warehouseDb.getEntitiesOverview();
//     }),
//     listWarehouses: protectedProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(500).optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listWarehouses(input?.search, input?.limit);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : rows.filter(row => allowed.includes(row.id));
//       }),
//     previewListWarehouses: publicProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(500).optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listWarehouses(input?.search, input?.limit);
//       }),
//     listParties: protectedProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(5000).optional(),
//           })
//           .optional()
//       )
//       .query(({ input }) =>
//         warehouseDb.listParties(input?.search, input?.limit ?? 5000)
//       ),
//     previewListParties: publicProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(5000).optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listParties(input?.search, input?.limit ?? 5000);
//       }),
//     createWarehouse: administratorProcedure
//       .input(
//         z.object({
//           code: z.string().trim().min(1).max(64),
//           name: z.string().trim().min(1).max(255),
//           // kind: z.enum(["central", "branch", "storage"]),
//           kind: z.enum(["central", "branch", "storage"]).nullable(),
//           notes: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createWarehouse(input, ctx.user.id)
//       ),
//     updateWarehouse: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().positive(),
//           code: z.string().trim().min(1).max(64),
//           name: z.string().trim().min(1).max(255),
//           // kind: z.enum(["central", "branch", "storage"]),
//           kind: z.enum(["central", "branch", "storage"]).nullable(),
//           notes: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateWarehouse(input.id, input, ctx.user.id)
//       ),
//     deactivateWarehouse: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deactivateWarehouse(input.id, ctx.user.id)
//       ),
//     deleteWarehouse: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deleteWarehouse(input.id, ctx.user.id)
//       ),
//     createParty: administratorProcedure
//       .input(
//         z.object({
//           legacyNumber: z.string().trim().max(64).optional(),
//           name: z.string().trim().min(1).max(255),
//           type: z.enum(["supplier", "recipient", "both", "internal"]),
//           phone: z.string().trim().max(64).optional(),
//           address: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createParty(input, ctx.user.id)
//       ),
//     updateParty: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().positive(),
//           legacyNumber: z.string().trim().max(64).optional(),
//           name: z.string().trim().min(1).max(255),
//           type: z.enum(["supplier", "recipient", "both", "internal"]),
//           phone: z.string().trim().max(64).optional(),
//           address: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateParty(input.id, input, ctx.user.id)
//       ),
//     deactivateParty: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deactivateParty(input.id, ctx.user.id)
//       ),
//     listColleges: protectedProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(500).optional(),
//           })
//           .optional()
//       )
//       .query(({ input }) =>
//         warehouseDb.listColleges(input?.search, input?.limit)
//       ),
//     previewListColleges: publicProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(500).optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listColleges(input?.search, input?.limit);
//       }),
//     createCollege: administratorProcedure
//       .input(
//         z.object({
//           code: z.string().trim().max(64).optional(),
//           name: z.string().trim().min(1).max(255),
//           notes: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createCollege(input, ctx.user.id)
//       ),
//     updateCollege: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().positive(),
//           code: z.string().trim().max(64).optional(),
//           name: z.string().trim().min(1).max(255),
//           notes: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateCollege(input.id, input, ctx.user.id)
//       ),
//     deactivateCollege: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deactivateCollege(input.id, ctx.user.id)
//       ),
//   }),
//   memos: router({
//     list: protectedProcedure
//       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listMemos(input.type);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
//       }),
//     previewList: publicProcedure
//       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listMemos(input.type);
//       }),
//     nextSerialNumber: protectedProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           classification: z.enum([
//             "purchase",
//             "adjustment",
//             "transfer",
//             "return",
//           ]),
//           folderNumber: z.string().trim().max(64).optional(),
//         })
//       )
//       .query(({ input }) =>
//         warehouseDb.getNextMemoSerialNumber(
//           input.type,
//           input.classification,
//           input.folderNumber
//         )
//       ),
//     previewNextSerialNumber: publicProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           classification: z.enum([
//             "purchase",
//             "adjustment",
//             "transfer",
//             "return",
//           ]),
//           folderNumber: z.string().trim().max(64).optional(),
//         })
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getNextMemoSerialNumber(
//           input.type,
//           input.classification,
//           input.folderNumber
//         );
//       }),
//     nextMemoId: protectedProcedure.query(() => warehouseDb.getNextMemoId()),
//     previewNextMemoId: publicProcedure.query(({ ctx }) => {
//       assertPreviewAllowed(ctx);
//       return warehouseDb.getNextMemoId();
//     }),
//     create: dataEntryProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           classification: z.enum([
//             "purchase",
//             "adjustment",
//             "transfer",
//             "return",
//           ]),
//           memoNumber: z.string().trim().min(1).max(64),
//           warehouseId: z.number().int().positive(),
//           partyId: z.number().int().positive().optional(),
//           folderNumber: z.string().trim().max(64).optional(),
//           orderNumber: z.string().trim().max(128).optional(),
//           orderDate: z.date().optional(),
//           invoiceNumber: z.string().trim().max(128).optional(),
//           invoiceDate: z.date().optional(),
//           referenceNumber: z.string().trim().max(128).optional(),
//           memoDate: z.date(),
//           notes: z.string().trim().max(5000).optional(),
//           items: z
//             .array(
//               z.object({
//                 materialId: z.number().int().positive(),
//                 quantity: z.number().positive(),
//                 unitPrice: z.number().min(0).optional(),
//                 notes: z.string().trim().max(2000).optional(),
//               })
//             )
//             .min(1),
//         })
//       )
//       .mutation(async ({ ctx, input }) => {
//         let warehouseId = input.warehouseId;
//         if (ctx.user.role !== "admin") {
//           const assigned = await warehouseDb.listUserWarehouses(ctx.user.id);
//           const sessionWarehouseId = (ctx.user as { warehouseId?: number | null }).warehouseId;
//           const assignedWarehouseId =
//             sessionWarehouseId && assigned.some(row => row.id === sessionWarehouseId)
//               ? sessionWarehouseId
//               : assigned.length === 1
//                 ? assigned[0].id
//                 : null;
//           if (!assignedWarehouseId) {
//             throw new TRPCError({
//               code: "FORBIDDEN",
//               message: "لا يوجد مستودع واحد مسند إلى حسابك. اطلب من المدير إسناد المستودع.",
//             });
//           }
//           if (input.warehouseId !== assignedWarehouseId) {
//             throw new TRPCError({
//               code: "FORBIDDEN",
//               message: "لا يمكنك إنشاء مذكرة على مستودع غير مستودعك المسند.",
//             });
//           }
//           warehouseId = assignedWarehouseId;
//         }
//         await assertWarehouseAccess(ctx.user, warehouseId);
//         return warehouseDb.createMemo({
//           ...input,
//           warehouseId,
//           createdBy: ctx.user.id,
//         });
//       }),
//     details: protectedProcedure
//       .input(z.object({ id: z.number().int().nonnegative() }))
//       .query(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.id);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return memo;
//       }),
//     detailsByNumber: protectedProcedure
//       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
//       .query(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetailsByNumber(input.memoNumber);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return memo;
//       }),
//     update: dataEntryProcedure
//       .input(
//         z.object({
//           id: z.number().int().nonnegative(),
//           classification: z.enum([
//             "purchase",
//             "adjustment",
//             "transfer",
//             "return",
//           ]),
//           memoNumber: z.string().trim().min(1).max(64),
//           warehouseId: z.number().int().positive(),
//           partyId: z.number().int().positive().optional(),
//           folderNumber: z.string().trim().max(64).optional(),
//           orderNumber: z.string().trim().max(128).optional(),
//           orderDate: z.date().optional(),
//           invoiceNumber: z.string().trim().max(128).optional(),
//           invoiceDate: z.date().optional(),
//           referenceNumber: z.string().trim().max(128).optional(),
//           memoDate: z.date(),
//           notes: z.string().trim().max(5000).optional(),
//           items: z
//             .array(
//               z.object({
//                 materialId: z.number().int().positive(),
//                 quantity: z.number().positive(),
//                 unitPrice: z.number().min(0).optional(),
//                 notes: z.string().trim().max(2000).optional(),
//               })
//             )
//             .min(1),
//         })
//       )
//       .mutation(async ({ ctx, input }) => {
//         await assertWarehouseAccess(ctx.user, input.warehouseId);
//         const existing = await warehouseDb.getMemoDetails(input.id);
//         await assertWarehouseAccess(ctx.user, existing.warehouseId);
//         // أمين السر (warehouse_keeper): شهر تقويمي واحد من إنشاء المذكرة فقط.
//         // admin وdata_entry بلا حدّ؛ reviewer وuser ممنوعان أصلًا من هذا الإجراء.
//         if (!canEditMemo(ctx.user.role, existing.createdAt)) {
//           throw new TRPCError({
//             code: "FORBIDDEN",
//             message:
//               "انتهت مهلة تعديل هذه المذكرة لأمين السر (شهر واحد من تاريخ إنشائها). يمكن للإدارة أو إدخال البيانات إجراء التعديل.",
//           });
//         }
//         return warehouseDb.updateMemo({ ...input, updatedBy: ctx.user.id });
//       }),
//     previewDetails: publicProcedure
//       .input(z.object({ id: z.number().int().nonnegative() }))
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMemoDetails(input.id);
//       }),
//     previewDetailsByNumber: publicProcedure
//       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMemoDetailsByNumber(input.memoNumber);
//       }),
//     cancel: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.id);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return warehouseDb.cancelMemo(input.id, ctx.user.id);
//       }),
//     approve: reviewerProcedure
//       .input(z.object({ id: z.number().int().nonnegative() }))
//       .mutation(() => {
//         throw new TRPCError({
//           code: "BAD_REQUEST",
//           message: "لم يعد هناك اعتماد منفصل؛ يتم التحقق وترحيل المخزون عند إنشاء المذكرة.",
//         });
//       }),
//     delete: dataEntryProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.id);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return warehouseDb.deleteMemo(input.id, ctx.user.id, ctx.user.role);
//       }),
//   }),
//   finance: router({
//     entries: protectedProcedure.query(async ({ ctx }) => {
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       return warehouseDb.listFinancialEntries(allowed);
//     }),
//     reconciliationSummary: protectedProcedure.query(async ({ ctx }) => {
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       return warehouseDb.listFinanceReconciliationSummary(allowed);
//     }),
//     coordinationIncoming: protectedProcedure.query(async ({ ctx }) => {
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       return warehouseDb.listCoordinationIncoming(allowed);
//     }),
//     reconcileAll: reviewerProcedure.mutation(async ({ ctx }) => {
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       const memos = [
//         ...(await warehouseDb.listMemos("inbound")),
//         ...(await warehouseDb.listMemos("outbound")),
//       ].filter(memo => memo.status !== "cancelled" && (allowed === null || allowed.includes(memo.warehouseId)));
//       let matched = 0;
//       let mismatch = 0;
//       let notFound = 0;
//       for (const memo of memos) {
//         const result = await warehouseDb.reconcileMemo(memo.id, ctx.user.id);
//         if (result.status === "matched") matched += 1;
//         else if (result.status === "mismatch") mismatch += 1;
//         else if (result.status === "not_found") notFound += 1;
//       }
//       return { total: memos.length, matched, mismatch, notFound };
//     }),
//     validateImport: administratorProcedure
//       .input(z.object({
//         base64: z.string().min(1).max(40_000_000),
//         filename: z.string().trim().max(255).optional(),
//       }))
//       .mutation(({ input }) => validateFinancialWorkbook(input.base64, input.filename)),
//     commitImport: administratorProcedure
//       .input(z.object({
//         base64: z.string().min(1).max(40_000_000),
//         filename: z.string().trim().min(1).max(255),
//       }))
//       .mutation(({ ctx, input }) =>
//         commitFinancialWorkbook({ ...input, createdBy: ctx.user.id })
//       ),
//     reconciliation: protectedProcedure
//       .input(z.object({ memoId: z.number().int().nonnegative() }))
//       .query(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.memoId);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return warehouseDb.getMemoReconciliation(input.memoId);
//       }),
//     reconcile: reviewerProcedure
//       .input(z.object({ memoId: z.number().int().nonnegative() }))
//       .mutation(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.memoId);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return warehouseDb.reconcileMemo(input.memoId, ctx.user.id);
//       }),
//   }),
//   statistics: router({
//     dashboard: warehouseKeeperProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) =>
//         warehouseDb.getWarehouseStatistics({
//           ...(input ?? {}),
//           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
//         })
//       ),
//     previewDashboard: publicProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getWarehouseStatistics(input ?? {});
//       }),
//     deliveredQuantity: warehouseKeeperProcedure
//       .input(
//         z
//           .object({
//             partyId: z.number().int().positive().optional(),
//             materialId: z.number().int().positive().optional(),
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) =>
//         warehouseDb.getDeliveredQuantityStatistics({
//           ...(input ?? {}),
//           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
//         })
//       ),
//     previewDeliveredQuantity: publicProcedure
//       .input(
//         z
//           .object({
//             partyId: z.number().int().positive().optional(),
//             materialId: z.number().int().positive().optional(),
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getDeliveredQuantityStatistics(input ?? {});
//       }),
//     materialWarehouseBalance: warehouseKeeperProcedure
//       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
//       .query(async ({ ctx, input }) => {
//         if (input.warehouseId) await assertWarehouseAccess(ctx.user, input.warehouseId);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return warehouseDb.getMaterialWarehouseBalance({ ...input, allowedWarehouseIds: allowed });
//       }),
//     previewMaterialWarehouseBalance: publicProcedure
//       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
//       .query(async ({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMaterialWarehouseBalance(input);
//       }),
//     materialWarehouseCostEstimate: warehouseKeeperProcedure
//       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
//       .query(async ({ ctx, input }) => {
//         await assertWarehouseAccess(ctx.user, input.warehouseId);
//         return warehouseDb.getMaterialWarehouseCostEstimate(input);
//       }),
//     previewMaterialWarehouseCostEstimate: publicProcedure
//       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
//       .query(async ({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMaterialWarehouseCostEstimate(input);
//       }),
//   }),
//   reports: router({
//     journalLines: protectedProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           fromDate: z.date().optional(),
//           toDate: z.date().optional(),
//         })
//       )
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listJournalLines(input);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
//       }),
//     previewJournalLines: publicProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           fromDate: z.date().optional(),
//           toDate: z.date().optional(),
//         })
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listJournalLines(input);
//       }),
//   }),
//   inventory: router({
//     countMaterials: warehouseKeeperProcedure
//       .input(z.object({ search: z.string().trim().max(160).optional() }))
//       .query(async ({ ctx, input }) => {
//         const warehouseId = ctx.user.warehouseId;
//         if (!warehouseId) {
//           throw new TRPCError({ code: "BAD_REQUEST", message: "لا يوجد مستودع محدد في جلسة المستخدم الحالية." });
//         }
//         await assertWarehouseAccess(ctx.user, warehouseId);
//         return inventoryCountDb.listInventoryCountMaterials(warehouseId, input.search);
//       }),
//     counts: warehouseKeeperProcedure.query(async ({ ctx }) =>
//       ctx.user.warehouseId
//         ? inventoryCountDb.listInventoryCounts([ctx.user.warehouseId])
//         : inventoryCountDb.listInventoryCounts([])
//     ),
//     createCount: warehouseKeeperProcedure
//       .input(z.object({
//         countDate: z.coerce.date(),
//         items: z.array(z.object({
//           materialId: z.number().int().positive(),
//           actualQuantity: z.string().regex(/^\d+(\.\d{1,3})?$/),
//           notes: z.string().trim().max(2000).optional(),
//         })).min(1),
//       }))
//       .mutation(async ({ ctx, input }) => {
//         const warehouseId = ctx.user.warehouseId;
//         if (!warehouseId) {
//           throw new TRPCError({ code: "BAD_REQUEST", message: "لا يوجد مستودع محدد في جلسة المستخدم الحالية." });
//         }
//         await assertWarehouseAccess(ctx.user, warehouseId);
//         return inventoryCountDb.createInventoryCount({ ...input, warehouseId, createdBy: ctx.user.id });
//       }),
//     submitCount: warehouseKeeperProcedure
//       .input(z.object({ countId: z.number().int().positive() }))
//       .mutation(({ ctx, input }) => inventoryCountDb.submitInventoryCount(input.countId, ctx.user.id)),
//     approveCount: reviewerProcedure
//       .input(z.object({ countId: z.number().int().positive() }))
//       .mutation(({ ctx, input }) => inventoryCountDb.approveInventoryCount(input.countId, ctx.user.id)),
//     listBalances: protectedProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//             search: z.string().trim().max(160).optional(),
//             limit: z.number().int().min(1).max(100).optional(),
//             offset: z.number().int().min(0).optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listInventoryBalancePage(input);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : { ...rows, rows: rows.rows.filter(row => allowed.includes(row.warehouseId)) };
//       }),
//     previewBalances: publicProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//             search: z.string().trim().max(160).optional(),
//             limit: z.number().int().min(1).max(100).optional(),
//             offset: z.number().int().min(0).optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listInventoryBalancePage(input);
//       }),
//     reportBalances: protectedProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//             search: z.string().trim().max(160).optional(),
//             onlyMoved: z.boolean().optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listInventoryBalances(input);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
//       }),
//     previewReportBalances: publicProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//             search: z.string().trim().max(160).optional(),
//             onlyMoved: z.boolean().optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listInventoryBalances(input);
//       }),
//     materialCard: protectedProcedure
//       .input(
//         z.object({
//           materialId: z.number().int().positive(),
//           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
//           warehouseId: z.number().int().positive().optional(),
//           partyId: z.number().int().positive().nullable().optional(),
//         })
//       )
//       .query(async ({ ctx, input }) => {
//         const allowedWarehouseIds = await getAccessibleWarehouseIds(ctx.user);
//         if (input.warehouseId !== undefined) {
//           await assertWarehouseAccess(ctx.user, input.warehouseId);
//           return warehouseDb.getMaterialCard({ ...input, warehouseIds: [input.warehouseId] });
//         }
//         if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
//           throw new TRPCError({ code: "FORBIDDEN", message: "لا يوجد مستودع مسند إليك لعرض بطاقة المادة." });
//         return warehouseDb.getMaterialCard({ ...input, warehouseIds: allowedWarehouseIds ?? undefined });
//       }),
//     previewMaterialCard: publicProcedure
//       .input(
//         z.object({
//           materialId: z.number().int().positive(),
//           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
//           warehouseId: z.number().int().positive().optional(),
//           partyId: z.number().int().positive().nullable().optional(),
//         })
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMaterialCard(input);
//       }),
//   }),
//   imports: router({
//     validate: administratorProcedure
//       .input(
//         z.object({
//           category: z.enum(importCategories),
//           base64: z.string().min(1).max(40_000_000),
//         })
//       )
//       .mutation(({ input }) => validateWorkbook(input.category, input.base64)),
//     validateMemos: administratorProcedure
//       .input(
//         z.object({
//           headerBase64: z.string().min(1).max(40_000_000),
//           itemBase64: z.string().min(1).max(40_000_000),
//         })
//       )
//       .mutation(({ input }) =>
//         validateMemoWorkbooks(input.headerBase64, input.itemBase64)
//       ),
//     commit: administratorProcedure
//       .input(
//         z.object({
//           category: z.enum(importCategories),
//           base64: z.string().min(1).max(40_000_000),
//           filename: z.string().trim().min(1).max(255),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         commitCumulativeImport({ ...input, createdBy: ctx.user.id })
//       ),
//     previewSql: administratorProcedure
//       .input(z.object({ base64: z.string().min(1).max(40_000_000) }))
//       .mutation(({ input }) => previewSqlImport(input.base64)),
//     commitSql: administratorProcedure
//       .input(
//         z.object({
//           base64: z.string().min(1).max(40_000_000),
//           filename: z.string().trim().min(1).max(255),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         commitSqlImport({ ...input, createdBy: ctx.user.id })
//       ),
//     commitMemos: administratorProcedure
//       .input(
//         z.object({
//           headerBase64: z.string().min(1).max(40_000_000),
//           itemBase64: z.string().min(1).max(40_000_000),
//           headerFilename: z.string().trim().min(1).max(255),
//           itemFilename: z.string().trim().min(1).max(255),
//           source: z.enum(["SRC", "CST"]),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         commitLinkedMemoImport({ ...input, createdBy: ctx.user.id })
//       ),
//   }),
//   materials: router({
//     page: protectedProcedure
//       .input(z.object({
//         search: z.string().max(160).optional(),
//         page: z.number().int().min(1).optional(),
//         pageSize: z.number().int().min(1).max(100).optional(),
//       }).optional())
//       .query(({ input }) =>
//         warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20)
//       ),
//     previewPage: publicProcedure
//       .input(z.object({
//         search: z.string().max(160).optional(),
//         page: z.number().int().min(1).optional(),
//         pageSize: z.number().int().min(1).max(100).optional(),
//       }).optional())
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20);
//       }),
//     list: protectedProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(5000).optional(),
//             warehouseId: z.number().int().positive().optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) => {
//         if (input?.warehouseId)
//           await assertWarehouseAccess(ctx.user, input.warehouseId);
//         return warehouseDb.listMaterials(
//           input?.search,
//           input?.limit ?? 5000,
//           input?.warehouseId,
//           await getAccessibleWarehouseIds(ctx.user)
//         );
//       }),
//     previewList: publicProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(5000).optional(),
//             warehouseId: z.number().int().positive().optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listMaterials(
//           input?.search,
//           input?.limit ?? 5000,
//           input?.warehouseId
//         );
//       }),
//     create: administratorProcedure
//       .input(
//         z.object({
//           code: z.string().trim().min(1).max(64),
//           name: z.string().trim().min(1).max(500),
//           description: z.string().trim().max(5000).optional(),
//           unit: z.string().trim().min(1).max(64),
//           barcode: z.string().trim().max(128).optional(),
//           minimumStock: z.number().min(0).max(999999999),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createMaterial(input, ctx.user.id)
//       ),
//     update: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().positive(),
//           code: z.string().trim().min(1).max(64),
//           name: z.string().trim().min(1).max(500),
//           description: z.string().trim().max(5000).optional(),
//           unit: z.string().trim().min(1).max(64),
//           barcode: z.string().trim().max(128).optional(),
//           minimumStock: z.number().min(0).max(999999999),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateMaterial(input.id, input, ctx.user.id)
//       ),
//     deactivate: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deactivateMaterial(input.id, ctx.user.id)
//       ),
//     delete: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deleteMaterial(input.id, ctx.user.id)
//       ),
//   }),
// });

// export type AppRouter = typeof appRouter;

// // import { TRPCError } from "@trpc/server";
// // import { COOKIE_NAME } from "@shared/const";
// // import { canEditMemo } from "@shared/memoEditWindow";
// // import { z } from "zod";
// // import { userRoles, WarehouseRole } from "../drizzle/schema";
// // import * as warehouseDb from "./db";
// // import {
// //   commitCumulativeImport,
// //   commitLinkedMemoImport,
// // } from "./cumulativeImport";
// // import {
// //   importCategories,
// //   validateMemoWorkbooks,
// //   validateWorkbook,
// // } from "./importValidator";
// // import {
// //   commitFinancialWorkbook,
// //   validateFinancialWorkbook,
// // } from "./financialImport";
// // import { getSessionCookieOptions } from "./_core/cookies";
// // import { ENV } from "./_core/env";
// // import { sdk } from "./_core/sdk";
// // import {
// //   clearLocalLoginFailures,
// //   isValidUsername,
// //   isLocalLoginBlocked,
// //   normalizeUsername,
// //   recordLocalLoginFailure,
// //   verifyLocalPassword,
// // } from "./localAuth";
// // import { systemRouter } from "./_core/systemRouter";
// // import { getAlerts } from "./alerts";
// // import { getLastBackupAt, isBackupOverdue } from "./backup";
// // import { commitSqlImport, previewSqlImport } from "./sqlImport";
// // import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

// // const withRoles = (...roles: WarehouseRole[]) =>
// //   protectedProcedure.use(({ ctx, next }) => {
// //     const currentRole = String(ctx.user?.role ?? "").trim().toLowerCase();
// //     const allowedRoles = roles.map(role => String(role).trim().toLowerCase());
// //     // المدير يمتلك كل صلاحيات النظام، حتى لو أضيف إجراء جديد إلى دور محدد لاحقاً.
// //     if (!ctx.user || (currentRole !== "admin" && !allowedRoles.includes(currentRole))) {
// //       throw new TRPCError({
// //         code: "FORBIDDEN",
// //         message: "لا تملك الصلاحية المطلوبة لتنفيذ هذه العملية.",
// //       });
// //     }
// //     return next();
// //   });

// // export const warehouseKeeperProcedure = withRoles("warehouse_keeper", "reviewer", "admin");
// // export const dataEntryProcedure = withRoles(
// //   "data_entry",
// //   "warehouse_keeper",
// //   "admin"
// // );
// // export const reviewerProcedure = withRoles("reviewer", "admin");
// // export const administratorProcedure = withRoles("admin");

// // // توحيد فحص دور المدير في كل المسارات، خصوصاً بعد بقاء جلسة قديمة في المتصفح.
// // const isAdminUser = (user: { role: WarehouseRole }) =>
// //   String(user.role).trim().toLowerCase() === "admin";

// // async function assertWarehouseAccess(user: { id: number; role: WarehouseRole }, warehouseId: number) {
// //   if (isAdminUser(user)) return;
// //   const assigned = await warehouseDb.listUserWarehouses(user.id);
// //   if (!assigned.some(warehouse => warehouse.id === warehouseId)) {
// //     throw new TRPCError({
// //       code: "FORBIDDEN",
// //       message: "لا تملك صلاحية الوصول إلى هذا المستودع.",
// //     });
// //   }
// // }

// // async function getAccessibleWarehouseIds(user: any): Promise<number[] | null> {
// //   if (isAdminUser(user)) return null;
// //   const assigned = await warehouseDb.listUserWarehouses(user.id);
// //   return assigned.map(warehouse => warehouse.id);
// // }

// // // معاينة التطوير تعرض بيانات حقيقية بلا تسجيل دخول، لذلك تقتصر على
// // // الاتصال المحلي (loopback) في غير بيئة الإنتاج، أو تفعيل صريح بالبيئة.
// // function assertPreviewAllowed(ctx: { req: any }) {
// //   if (process.env.NODE_ENV === "production")
// //     throw new TRPCError({ code: "FORBIDDEN" });
// //   if (process.env.ALLOW_DEV_PREVIEW === "true") return;
// //   const ip = String(
// //     ctx.req?.ip || ctx.req?.socket?.remoteAddress || ""
// //   ).replace(/^::ffff:/, "");
// //   if (!["127.0.0.1", "::1", "localhost"].includes(ip))
// //     throw new TRPCError({
// //       code: "FORBIDDEN",
// //       message:
// //         "معاينة التطوير متاحة من الجهاز المحلي فقط. فعّل ALLOW_DEV_PREVIEW=true صراحة إذا كنت تعرف ما تفعل.",
// //     });
// // }

// // export const appRouter = router({
// //   system: systemRouter,
// //   auth: router({
// //     me: publicProcedure.query(opts => opts.ctx.user),
// //     assignedWarehouses: protectedProcedure.query(({ ctx }) =>
// //       warehouseDb.listUserWarehouses(ctx.user.id)
// //     ),
// //     loginWarehouses: publicProcedure.query(async () => {
// //       const warehouses = await warehouseDb.listWarehouses("", 500);
// //       return warehouses.filter(warehouse => warehouse.isActive);
// //     }),
// //     logout: publicProcedure.mutation(({ ctx }) => {
// //       ctx.res.clearCookie(COOKIE_NAME, {
// //         ...getSessionCookieOptions(ctx.req),
// //         maxAge: -1,
// //       });
// //       return { success: true } as const;
// //     }),
// //     passwordLogin: publicProcedure
// //       .input(
// //         z.object({
// //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// //           password: z.string().min(1).max(128),
// //           warehouseId: z.number().int().positive(),
// //         })
// //       )
// //       .mutation(async ({ ctx, input }) => {
// //         const username = normalizeUsername(input.username);
// //         const clientIp = ctx.req.ip || ctx.req.socket.remoteAddress || "unknown";
// //         const rateLimitKey = `${clientIp}:${username}`;
// //         if (isLocalLoginBlocked(rateLimitKey))
// //           throw new TRPCError({
// //             code: "TOO_MANY_REQUESTS",
// //             message: "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا.",
// //           });

// //         const credential = await warehouseDb.getUserCredentialByUsername(username);
// //         const validPassword = await verifyLocalPassword(
// //           input.password,
// //           credential?.passwordHash
// //         );
// //         if (!credential || !validPassword) {
// //           const blocked = recordLocalLoginFailure(rateLimitKey);
// //           throw new TRPCError({
// //             code: blocked ? "TOO_MANY_REQUESTS" : "UNAUTHORIZED",
// //             message: blocked
// //               ? "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا."
// //               : "اسم المستخدم أو كلمة المرور غير صحيحة.",
// //           });
// //         }

// //         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
// //         if (!warehouse || !warehouse.isActive)
// //           throw new TRPCError({
// //             code: "BAD_REQUEST",
// //             message: "المستودع المحدد غير موجود أو غير نشط.",
// //           });
// //         const assignedWarehouses = await warehouseDb.listUserWarehouses(credential.id);
// //         if (
// //           credential.role !== "admin" &&
// //           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
// //         )
// //           throw new TRPCError({
// //             code: "FORBIDDEN",
// //             message: "لا يملك هذا الحساب صلاحية الدخول إلى المستودع المحدد.",
// //           });

// //         clearLocalLoginFailures(rateLimitKey);
// //         const sessionToken = await sdk.createSessionToken(credential.openId, {
// //           name: credential.name ?? credential.username ?? `Local user ${credential.id}`,
// //           warehouseId: warehouse.id,
// //           warehouseName: warehouse.name,
// //           authVersion: credential.authVersion,
// //         });
// //         ctx.res.cookie(
// //           COOKIE_NAME,
// //           sessionToken,
// //           getSessionCookieOptions(ctx.req)
// //         );
// //         await warehouseDb.touchUserLastSignedIn(credential.openId);
// //         return {
// //           success: true as const,
// //           user: {
// //             id: credential.id,
// //             name: credential.name,
// //             role: credential.role,
// //             warehouseId: warehouse.id,
// //             warehouseName: warehouse.name,
// //           },
// //         };
// //       }),
// //     localLogin: publicProcedure
// //       .input(
// //         z.object({
// //           userId: z.number().int().positive(),
// //           password: z.string().min(1).max(256),
// //           warehouseId: z.number().int().positive(),
// //         })
// //       )
// //       .mutation(async ({ ctx, input }) => {
// //         if (!ENV.localDevLoginEnabled)
// //           throw new TRPCError({
// //             code: "FORBIDDEN",
// //             message:
// //               "الدخول المحلي غير مفعّل. شغّل المشروع عبر pnpm dev وأضف LOCAL_DEV_LOGIN_ENABLED=true إلى ملف .env.",
// //           });
// //         if (
// //           !ENV.localDevLoginPassword ||
// //           input.password !== ENV.localDevLoginPassword
// //         )
// //           throw new TRPCError({
// //             code: "UNAUTHORIZED",
// //             message: "كلمة مرور الدخول المحلي غير صحيحة.",
// //           });
// //         const user = await warehouseDb.getUserById(input.userId);
// //         if (!user)
// //           throw new TRPCError({
// //             code: "NOT_FOUND",
// //             message: `لم يُعثر على المستخدم المحلي رقم ${input.userId} في قاعدة البيانات.`,
// //           });
// //         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
// //         if (!warehouse || !warehouse.isActive)
// //           throw new TRPCError({
// //             code: "BAD_REQUEST",
// //             message: "المستودع المحدد غير موجود أو غير نشط.",
// //           });
// //         const assignedWarehouses = await warehouseDb.listUserWarehouses(user.id);
// //         if (
// //           !isAdminUser(user) &&
// //           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
// //         )
// //           throw new TRPCError({
// //             code: "FORBIDDEN",
// //             message:
// //               "هذا المستخدم غير مسند إلى المستودع المحدد. اطلب من المدير إسناده أولاً.",
// //           });
// //         const sessionToken = await sdk.createSessionToken(user.openId, {
// //           name: user.name ?? `Local user ${user.id}`,
// //           warehouseId: warehouse.id,
// //           warehouseName: warehouse.name,
// //           authVersion: user.authVersion,
// //         });
// //         ctx.res.cookie(
// //           COOKIE_NAME,
// //           sessionToken,
// //           getSessionCookieOptions(ctx.req)
// //         );
// //         return {
// //           success: true,
// //           user: {
// //             id: user.id,
// //             name: user.name,
// //             role: user.role,
// //             warehouseId: warehouse.id,
// //             warehouseName: warehouse.name,
// //           },
// //         } as const;
// //       }),
// //   }),
// //   users: router({
// //     list: administratorProcedure.query(() => warehouseDb.listUsers()),
// //     previewList: publicProcedure.query(({ ctx }) => {
// //       assertPreviewAllowed(ctx);
// //       return warehouseDb.listUsers();
// //     }),
// //     updateAccess: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().nonnegative(),
// //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// //           password: z.preprocess(
// //             value => (value === "" ? undefined : value),
// //             z.string().min(12).max(128).optional()
// //           ),
// //           role: z.enum(userRoles),
// //           warehouseIds: z.array(z.number().int().positive()).max(500),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateUserAccess({ ...input, actorId: ctx.user.id })
// //       ),
// //     create: administratorProcedure
// //       .input(
// //         z.object({
// //           name: z.string().trim().min(2).max(160),
// //           email: z.string().trim().email().optional().or(z.literal("")),
// //           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
// //           password: z.string().min(12).max(128),
// //           role: z.enum(userRoles),
// //           warehouseIds: z.array(z.number().int().positive()).max(500),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createLocalUser({ ...input, actorId: ctx.user.id })
// //       ),
// //   }),
// //   adminAudit: router({
// //     list: administratorProcedure
// //       .input(
// //         z
// //           .object({ limit: z.number().int().min(1).max(500).optional() })
// //           .optional()
// //       )
// //       .query(({ input }) => warehouseDb.listAdminAuditLogs(input?.limit)),
// //     previewList: publicProcedure
// //       .input(
// //         z
// //           .object({ limit: z.number().int().min(1).max(500).optional() })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listAdminAuditLogs(input?.limit);
// //       }),
// //   }),
// //   warehouse: router({
// //     dashboard: protectedProcedure.query(async ({ ctx }) =>
// //       warehouseDb.getWarehouseDashboard(
// //         await getAccessibleWarehouseIds(ctx.user)
// //       )
// //     ),
// //     previewDashboard: publicProcedure.query(({ ctx }) => {
// //       assertPreviewAllowed(ctx);
// //       return warehouseDb.getWarehouseDashboard();
// //     }),
// //     importStatus: administratorProcedure.query(() => ({ permitted: true })),
// //     memoReviewAccess: reviewerProcedure.query(() => ({ permitted: true })),
// //     memoEntryAccess: dataEntryProcedure.query(() => ({ permitted: true })),
// //     stockAccess: warehouseKeeperProcedure.query(() => ({ permitted: true })),
// //     alerts: protectedProcedure.query(async ({ ctx }) =>
// //       getAlerts(await getAccessibleWarehouseIds(ctx.user))
// //     ),
// //     backupStatus: administratorProcedure.query(async () => {
// //       const db = await warehouseDb.getDb();
// //       const lastBackupAt = await getLastBackupAt(db);
// //       return { lastBackupAt, overdue: isBackupOverdue(lastBackupAt) };
// //     }),
// //   }),
// //   entities: router({
// //     overview: protectedProcedure.query(async ({ ctx }) => {
// //       const overview = await warehouseDb.getEntitiesOverview();
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       return allowed === null
// //         ? overview
// //         : {
// //             ...overview,
// //             warehouses: overview.warehouses.filter(row =>
// //               allowed.includes(row.id)
// //             ),
// //           };
// //     }),
// //     previewOverview: publicProcedure.query(({ ctx }) => {
// //       assertPreviewAllowed(ctx);
// //       return warehouseDb.getEntitiesOverview();
// //     }),
// //     listWarehouses: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(500).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listWarehouses(input?.search, input?.limit);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.id));
// //       }),
// //     previewListWarehouses: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(500).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listWarehouses(input?.search, input?.limit);
// //       }),
// //     listParties: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(5000).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ input }) =>
// //         warehouseDb.listParties(input?.search, input?.limit ?? 5000)
// //       ),
// //     previewListParties: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(5000).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listParties(input?.search, input?.limit ?? 5000);
// //       }),
// //     createWarehouse: administratorProcedure
// //       .input(
// //         z.object({
// //           code: z.string().trim().min(1).max(64),
// //           name: z.string().trim().min(1).max(255),
// //           // kind: z.enum(["central", "branch", "storage"]),
// //           kind: z.enum(["central", "branch", "storage"]).nullable(),
// //           notes: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createWarehouse(input, ctx.user.id)
// //       ),
// //     updateWarehouse: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().positive(),
// //           code: z.string().trim().min(1).max(64),
// //           name: z.string().trim().min(1).max(255),
// //           // kind: z.enum(["central", "branch", "storage"]),
// //           kind: z.enum(["central", "branch", "storage"]).nullable(),
// //           notes: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateWarehouse(input.id, input, ctx.user.id)
// //       ),
// //     deactivateWarehouse: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deactivateWarehouse(input.id, ctx.user.id)
// //       ),
// //     deleteWarehouse: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deleteWarehouse(input.id, ctx.user.id)
// //       ),
// //     createParty: administratorProcedure
// //       .input(
// //         z.object({
// //           legacyNumber: z.string().trim().max(64).optional(),
// //           name: z.string().trim().min(1).max(255),
// //           type: z.enum(["supplier", "recipient", "both", "internal"]),
// //           phone: z.string().trim().max(64).optional(),
// //           address: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createParty(input, ctx.user.id)
// //       ),
// //     updateParty: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().positive(),
// //           legacyNumber: z.string().trim().max(64).optional(),
// //           name: z.string().trim().min(1).max(255),
// //           type: z.enum(["supplier", "recipient", "both", "internal"]),
// //           phone: z.string().trim().max(64).optional(),
// //           address: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateParty(input.id, input, ctx.user.id)
// //       ),
// //     deactivateParty: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deactivateParty(input.id, ctx.user.id)
// //       ),
// //     listColleges: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(500).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ input }) =>
// //         warehouseDb.listColleges(input?.search, input?.limit)
// //       ),
// //     previewListColleges: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(500).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listColleges(input?.search, input?.limit);
// //       }),
// //     createCollege: administratorProcedure
// //       .input(
// //         z.object({
// //           code: z.string().trim().max(64).optional(),
// //           name: z.string().trim().min(1).max(255),
// //           notes: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createCollege(input, ctx.user.id)
// //       ),
// //     updateCollege: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().positive(),
// //           code: z.string().trim().max(64).optional(),
// //           name: z.string().trim().min(1).max(255),
// //           notes: z.string().trim().max(5000).optional(),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateCollege(input.id, input, ctx.user.id)
// //       ),
// //     deactivateCollege: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deactivateCollege(input.id, ctx.user.id)
// //       ),
// //   }),
// //   memos: router({
// //     list: protectedProcedure
// //       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listMemos(input.type);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// //       }),
// //     previewList: publicProcedure
// //       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listMemos(input.type);
// //       }),
// //     nextSerialNumber: protectedProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           classification: z.enum([
// //             "purchase",
// //             "adjustment",
// //             "transfer",
// //             "return",
// //           ]),
// //           folderNumber: z.string().trim().max(64).optional(),
// //         })
// //       )
// //       .query(({ input }) =>
// //         warehouseDb.getNextMemoSerialNumber(
// //           input.type,
// //           input.classification,
// //           input.folderNumber
// //         )
// //       ),
// //     previewNextSerialNumber: publicProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           classification: z.enum([
// //             "purchase",
// //             "adjustment",
// //             "transfer",
// //             "return",
// //           ]),
// //           folderNumber: z.string().trim().max(64).optional(),
// //         })
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getNextMemoSerialNumber(
// //           input.type,
// //           input.classification,
// //           input.folderNumber
// //         );
// //       }),
// //     nextMemoId: protectedProcedure.query(() => warehouseDb.getNextMemoId()),
// //     previewNextMemoId: publicProcedure.query(({ ctx }) => {
// //       assertPreviewAllowed(ctx);
// //       return warehouseDb.getNextMemoId();
// //     }),
// //     create: dataEntryProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           classification: z.enum([
// //             "purchase",
// //             "adjustment",
// //             "transfer",
// //             "return",
// //           ]),
// //           memoNumber: z.string().trim().min(1).max(64),
// //           warehouseId: z.number().int().positive(),
// //           partyId: z.number().int().positive().optional(),
// //           folderNumber: z.string().trim().max(64).optional(),
// //           orderNumber: z.string().trim().max(128).optional(),
// //           orderDate: z.date().optional(),
// //           invoiceNumber: z.string().trim().max(128).optional(),
// //           invoiceDate: z.date().optional(),
// //           referenceNumber: z.string().trim().max(128).optional(),
// //           memoDate: z.date(),
// //           notes: z.string().trim().max(5000).optional(),
// //           items: z
// //             .array(
// //               z.object({
// //                 materialId: z.number().int().positive(),
// //                 quantity: z.number().positive(),
// //                 unitPrice: z.number().min(0).optional(),
// //                 notes: z.string().trim().max(2000).optional(),
// //               })
// //             )
// //             .min(1),
// //         })
// //       )
// //       .mutation(async ({ ctx, input }) => {
// //         let warehouseId = input.warehouseId;
// //         if (ctx.user.role !== "admin") {
// //           const assigned = await warehouseDb.listUserWarehouses(ctx.user.id);
// //           const sessionWarehouseId = (ctx.user as { warehouseId?: number | null }).warehouseId;
// //           const assignedWarehouseId =
// //             sessionWarehouseId && assigned.some(row => row.id === sessionWarehouseId)
// //               ? sessionWarehouseId
// //               : assigned.length === 1
// //                 ? assigned[0].id
// //                 : null;
// //           if (!assignedWarehouseId) {
// //             throw new TRPCError({
// //               code: "FORBIDDEN",
// //               message: "لا يوجد مستودع واحد مسند إلى حسابك. اطلب من المدير إسناد المستودع.",
// //             });
// //           }
// //           if (input.warehouseId !== assignedWarehouseId) {
// //             throw new TRPCError({
// //               code: "FORBIDDEN",
// //               message: "لا يمكنك إنشاء مذكرة على مستودع غير مستودعك المسند.",
// //             });
// //           }
// //           warehouseId = assignedWarehouseId;
// //         }
// //         await assertWarehouseAccess(ctx.user, warehouseId);
// //         return warehouseDb.createMemo({
// //           ...input,
// //           warehouseId,
// //           createdBy: ctx.user.id,
// //         });
// //       }),
// //     details: protectedProcedure
// //       .input(z.object({ id: z.number().int().nonnegative() }))
// //       .query(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.id);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return memo;
// //       }),
// //     detailsByNumber: protectedProcedure
// //       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
// //       .query(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetailsByNumber(input.memoNumber);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return memo;
// //       }),
// //     update: dataEntryProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().nonnegative(),
// //           classification: z.enum([
// //             "purchase",
// //             "adjustment",
// //             "transfer",
// //             "return",
// //           ]),
// //           memoNumber: z.string().trim().min(1).max(64),
// //           warehouseId: z.number().int().positive(),
// //           partyId: z.number().int().positive().optional(),
// //           folderNumber: z.string().trim().max(64).optional(),
// //           orderNumber: z.string().trim().max(128).optional(),
// //           orderDate: z.date().optional(),
// //           invoiceNumber: z.string().trim().max(128).optional(),
// //           invoiceDate: z.date().optional(),
// //           referenceNumber: z.string().trim().max(128).optional(),
// //           memoDate: z.date(),
// //           notes: z.string().trim().max(5000).optional(),
// //           items: z
// //             .array(
// //               z.object({
// //                 materialId: z.number().int().positive(),
// //                 quantity: z.number().positive(),
// //                 unitPrice: z.number().min(0).optional(),
// //                 notes: z.string().trim().max(2000).optional(),
// //               })
// //             )
// //             .min(1),
// //         })
// //       )
// //       .mutation(async ({ ctx, input }) => {
// //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// //         const existing = await warehouseDb.getMemoDetails(input.id);
// //         await assertWarehouseAccess(ctx.user, existing.warehouseId);
// //         // أمين السر (warehouse_keeper): شهر تقويمي واحد من إنشاء المذكرة فقط.
// //         // admin وdata_entry بلا حدّ؛ reviewer وuser ممنوعان أصلًا من هذا الإجراء.
// //         if (!canEditMemo(ctx.user.role, existing.createdAt)) {
// //           throw new TRPCError({
// //             code: "FORBIDDEN",
// //             message:
// //               "انتهت مهلة تعديل هذه المذكرة لأمين السر (شهر واحد من تاريخ إنشائها). يمكن للإدارة أو إدخال البيانات إجراء التعديل.",
// //           });
// //         }
// //         return warehouseDb.updateMemo({ ...input, updatedBy: ctx.user.id });
// //       }),
// //     previewDetails: publicProcedure
// //       .input(z.object({ id: z.number().int().nonnegative() }))
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMemoDetails(input.id);
// //       }),
// //     previewDetailsByNumber: publicProcedure
// //       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMemoDetailsByNumber(input.memoNumber);
// //       }),
// //     cancel: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.id);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return warehouseDb.cancelMemo(input.id, ctx.user.id);
// //       }),
// //     approve: reviewerProcedure
// //       .input(z.object({ id: z.number().int().nonnegative() }))
// //       .mutation(() => {
// //         throw new TRPCError({
// //           code: "BAD_REQUEST",
// //           message: "لم يعد هناك اعتماد منفصل؛ يتم التحقق وترحيل المخزون عند إنشاء المذكرة.",
// //         });
// //       }),
// //     delete: dataEntryProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.id);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return warehouseDb.deleteMemo(input.id, ctx.user.id, ctx.user.role);
// //       }),
// //   }),
// //   finance: router({
// //     entries: protectedProcedure.query(async ({ ctx }) => {
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       return warehouseDb.listFinancialEntries(allowed);
// //     }),
// //     reconciliationSummary: protectedProcedure.query(async ({ ctx }) => {
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       return warehouseDb.listFinanceReconciliationSummary(allowed);
// //     }),
// //     coordinationIncoming: protectedProcedure.query(async ({ ctx }) => {
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       return warehouseDb.listCoordinationIncoming(allowed);
// //     }),
// //     reconcileAll: reviewerProcedure.mutation(async ({ ctx }) => {
// //       const allowed = await getAccessibleWarehouseIds(ctx.user);
// //       const memos = [
// //         ...(await warehouseDb.listMemos("inbound")),
// //         ...(await warehouseDb.listMemos("outbound")),
// //       ].filter(memo => memo.status !== "cancelled" && (allowed === null || allowed.includes(memo.warehouseId)));
// //       let matched = 0;
// //       let mismatch = 0;
// //       let notFound = 0;
// //       for (const memo of memos) {
// //         const result = await warehouseDb.reconcileMemo(memo.id, ctx.user.id);
// //         if (result.status === "matched") matched += 1;
// //         else if (result.status === "mismatch") mismatch += 1;
// //         else if (result.status === "not_found") notFound += 1;
// //       }
// //       return { total: memos.length, matched, mismatch, notFound };
// //     }),
// //     validateImport: administratorProcedure
// //       .input(z.object({
// //         base64: z.string().min(1).max(40_000_000),
// //         filename: z.string().trim().max(255).optional(),
// //       }))
// //       .mutation(({ input }) => validateFinancialWorkbook(input.base64, input.filename)),
// //     commitImport: administratorProcedure
// //       .input(z.object({
// //         base64: z.string().min(1).max(40_000_000),
// //         filename: z.string().trim().min(1).max(255),
// //       }))
// //       .mutation(({ ctx, input }) =>
// //         commitFinancialWorkbook({ ...input, createdBy: ctx.user.id })
// //       ),
// //     reconciliation: protectedProcedure
// //       .input(z.object({ memoId: z.number().int().nonnegative() }))
// //       .query(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.memoId);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return warehouseDb.getMemoReconciliation(input.memoId);
// //       }),
// //     reconcile: reviewerProcedure
// //       .input(z.object({ memoId: z.number().int().nonnegative() }))
// //       .mutation(async ({ ctx, input }) => {
// //         const memo = await warehouseDb.getMemoDetails(input.memoId);
// //         await assertWarehouseAccess(ctx.user, memo.warehouseId);
// //         return warehouseDb.reconcileMemo(input.memoId, ctx.user.id);
// //       }),
// //   }),
// //   statistics: router({
// //     dashboard: warehouseKeeperProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) =>
// //         warehouseDb.getWarehouseStatistics({
// //           ...(input ?? {}),
// //           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
// //         })
// //       ),
// //     previewDashboard: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getWarehouseStatistics(input ?? {});
// //       }),
// //     deliveredQuantity: warehouseKeeperProcedure
// //       .input(
// //         z
// //           .object({
// //             partyId: z.number().int().positive().optional(),
// //             materialId: z.number().int().positive().optional(),
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) =>
// //         warehouseDb.getDeliveredQuantityStatistics({
// //           ...(input ?? {}),
// //           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
// //         })
// //       ),
// //     previewDeliveredQuantity: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             partyId: z.number().int().positive().optional(),
// //             materialId: z.number().int().positive().optional(),
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getDeliveredQuantityStatistics(input ?? {});
// //       }),
// //     materialWarehouseBalance: warehouseKeeperProcedure
// //       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
// //       .query(async ({ ctx, input }) => {
// //         if (input.warehouseId) await assertWarehouseAccess(ctx.user, input.warehouseId);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return warehouseDb.getMaterialWarehouseBalance({ ...input, allowedWarehouseIds: allowed });
// //       }),
// //     previewMaterialWarehouseBalance: publicProcedure
// //       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
// //       .query(async ({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMaterialWarehouseBalance(input);
// //       }),
// //     materialWarehouseCostEstimate: warehouseKeeperProcedure
// //       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
// //       .query(async ({ ctx, input }) => {
// //         await assertWarehouseAccess(ctx.user, input.warehouseId);
// //         return warehouseDb.getMaterialWarehouseCostEstimate(input);
// //       }),
// //     previewMaterialWarehouseCostEstimate: publicProcedure
// //       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
// //       .query(async ({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMaterialWarehouseCostEstimate(input);
// //       }),
// //   }),
// //   reports: router({
// //     journalLines: protectedProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           fromDate: z.date().optional(),
// //           toDate: z.date().optional(),
// //         })
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listJournalLines(input);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// //       }),
// //     previewJournalLines: publicProcedure
// //       .input(
// //         z.object({
// //           type: z.enum(["inbound", "outbound"]),
// //           fromDate: z.date().optional(),
// //           toDate: z.date().optional(),
// //         })
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listJournalLines(input);
// //       }),
// //   }),
// //   inventory: router({
// //     listBalances: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //             search: z.string().trim().max(160).optional(),
// //             limit: z.number().int().min(1).max(100).optional(),
// //             offset: z.number().int().min(0).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listInventoryBalancePage(input);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : { ...rows, rows: rows.rows.filter(row => allowed.includes(row.warehouseId)) };
// //       }),
// //     previewBalances: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //             search: z.string().trim().max(160).optional(),
// //             limit: z.number().int().min(1).max(100).optional(),
// //             offset: z.number().int().min(0).optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listInventoryBalancePage(input);
// //       }),
// //     reportBalances: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //             search: z.string().trim().max(160).optional(),
// //             onlyMoved: z.boolean().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const rows = await warehouseDb.listInventoryBalances(input);
// //         const allowed = await getAccessibleWarehouseIds(ctx.user);
// //         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
// //       }),
// //     previewReportBalances: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             fromDate: z.date().optional(),
// //             toDate: z.date().optional(),
// //             search: z.string().trim().max(160).optional(),
// //             onlyMoved: z.boolean().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listInventoryBalances(input);
// //       }),
// //     materialCard: protectedProcedure
// //       .input(
// //         z.object({
// //           materialId: z.number().int().positive(),
// //           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
// //           warehouseId: z.number().int().positive().optional(),
// //           partyId: z.number().int().positive().nullable().optional(),
// //         })
// //       )
// //       .query(async ({ ctx, input }) => {
// //         const allowedWarehouseIds = await getAccessibleWarehouseIds(ctx.user);
// //         if (input.warehouseId !== undefined) {
// //           await assertWarehouseAccess(ctx.user, input.warehouseId);
// //           return warehouseDb.getMaterialCard({ ...input, warehouseIds: [input.warehouseId] });
// //         }
// //         if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
// //           throw new TRPCError({ code: "FORBIDDEN", message: "لا يوجد مستودع مسند إليك لعرض بطاقة المادة." });
// //         return warehouseDb.getMaterialCard({ ...input, warehouseIds: allowedWarehouseIds ?? undefined });
// //       }),
// //     previewMaterialCard: publicProcedure
// //       .input(
// //         z.object({
// //           materialId: z.number().int().positive(),
// //           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
// //           warehouseId: z.number().int().positive().optional(),
// //           partyId: z.number().int().positive().nullable().optional(),
// //         })
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.getMaterialCard(input);
// //       }),
// //   }),
// //   imports: router({
// //     validate: administratorProcedure
// //       .input(
// //         z.object({
// //           category: z.enum(importCategories),
// //           base64: z.string().min(1).max(40_000_000),
// //         })
// //       )
// //       .mutation(({ input }) => validateWorkbook(input.category, input.base64)),
// //     validateMemos: administratorProcedure
// //       .input(
// //         z.object({
// //           headerBase64: z.string().min(1).max(40_000_000),
// //           itemBase64: z.string().min(1).max(40_000_000),
// //         })
// //       )
// //       .mutation(({ input }) =>
// //         validateMemoWorkbooks(input.headerBase64, input.itemBase64)
// //       ),
// //     commit: administratorProcedure
// //       .input(
// //         z.object({
// //           category: z.enum(importCategories),
// //           base64: z.string().min(1).max(40_000_000),
// //           filename: z.string().trim().min(1).max(255),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         commitCumulativeImport({ ...input, createdBy: ctx.user.id })
// //       ),
// //     previewSql: administratorProcedure
// //       .input(z.object({ base64: z.string().min(1).max(40_000_000) }))
// //       .mutation(({ input }) => previewSqlImport(input.base64)),
// //     commitSql: administratorProcedure
// //       .input(
// //         z.object({
// //           base64: z.string().min(1).max(40_000_000),
// //           filename: z.string().trim().min(1).max(255),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         commitSqlImport({ ...input, createdBy: ctx.user.id })
// //       ),
// //     commitMemos: administratorProcedure
// //       .input(
// //         z.object({
// //           headerBase64: z.string().min(1).max(40_000_000),
// //           itemBase64: z.string().min(1).max(40_000_000),
// //           headerFilename: z.string().trim().min(1).max(255),
// //           itemFilename: z.string().trim().min(1).max(255),
// //           source: z.enum(["SRC", "CST"]),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         commitLinkedMemoImport({ ...input, createdBy: ctx.user.id })
// //       ),
// //   }),
// //   materials: router({
// //     page: protectedProcedure
// //       .input(z.object({
// //         search: z.string().max(160).optional(),
// //         page: z.number().int().min(1).optional(),
// //         pageSize: z.number().int().min(1).max(100).optional(),
// //       }).optional())
// //       .query(({ input }) =>
// //         warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20)
// //       ),
// //     previewPage: publicProcedure
// //       .input(z.object({
// //         search: z.string().max(160).optional(),
// //         page: z.number().int().min(1).optional(),
// //         pageSize: z.number().int().min(1).max(100).optional(),
// //       }).optional())
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20);
// //       }),
// //     list: protectedProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(5000).optional(),
// //             warehouseId: z.number().int().positive().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(async ({ ctx, input }) => {
// //         if (input?.warehouseId)
// //           await assertWarehouseAccess(ctx.user, input.warehouseId);
// //         return warehouseDb.listMaterials(
// //           input?.search,
// //           input?.limit ?? 5000,
// //           input?.warehouseId,
// //           await getAccessibleWarehouseIds(ctx.user)
// //         );
// //       }),
// //     previewList: publicProcedure
// //       .input(
// //         z
// //           .object({
// //             search: z.string().max(160).optional(),
// //             limit: z.number().int().min(1).max(5000).optional(),
// //             warehouseId: z.number().int().positive().optional(),
// //           })
// //           .optional()
// //       )
// //       .query(({ ctx, input }) => {
// //         assertPreviewAllowed(ctx);
// //         return warehouseDb.listMaterials(
// //           input?.search,
// //           input?.limit ?? 5000,
// //           input?.warehouseId
// //         );
// //       }),
// //     create: administratorProcedure
// //       .input(
// //         z.object({
// //           code: z.string().trim().min(1).max(64),
// //           name: z.string().trim().min(1).max(500),
// //           description: z.string().trim().max(5000).optional(),
// //           unit: z.string().trim().min(1).max(64),
// //           barcode: z.string().trim().max(128).optional(),
// //           minimumStock: z.number().min(0).max(999999999),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.createMaterial(input, ctx.user.id)
// //       ),
// //     update: administratorProcedure
// //       .input(
// //         z.object({
// //           id: z.number().int().positive(),
// //           code: z.string().trim().min(1).max(64),
// //           name: z.string().trim().min(1).max(500),
// //           description: z.string().trim().max(5000).optional(),
// //           unit: z.string().trim().min(1).max(64),
// //           barcode: z.string().trim().max(128).optional(),
// //           minimumStock: z.number().min(0).max(999999999),
// //         })
// //       )
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.updateMaterial(input.id, input, ctx.user.id)
// //       ),
// //     deactivate: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deactivateMaterial(input.id, ctx.user.id)
// //       ),
// //     delete: administratorProcedure
// //       .input(z.object({ id: z.number().int().positive() }))
// //       .mutation(({ ctx, input }) =>
// //         warehouseDb.deleteMaterial(input.id, ctx.user.id)
// //       ),
// //   }),
// // });

// // export type AppRouter = typeof appRouter;



// import { TRPCError } from "@trpc/server";
// import { COOKIE_NAME } from "@shared/const";
// import { canEditMemo } from "@shared/memoEditWindow";
// import { z } from "zod";
// import { userRoles, WarehouseRole } from "../drizzle/schema";
// import * as warehouseDb from "./db";
// import {
//   commitCumulativeImport,
//   commitLinkedMemoImport,
// } from "./cumulativeImport";
// import {
//   importCategories,
//   validateMemoWorkbooks,
//   validateWorkbook,
// } from "./importValidator";
// import {
//   commitFinancialWorkbook,
//   validateFinancialWorkbook,
// } from "./financialImport";
// import { getSessionCookieOptions } from "./_core/cookies";
// import { ENV } from "./_core/env";
// import { sdk } from "./_core/sdk";
// import {
//   clearLocalLoginFailures,
//   isValidUsername,
//   isLocalLoginBlocked,
//   normalizeUsername,
//   recordLocalLoginFailure,
//   verifyLocalPassword,
// } from "./localAuth";
// import { systemRouter } from "./_core/systemRouter";
// import { getAlerts } from "./alerts";
// import { getLastBackupAt, isBackupOverdue } from "./backup";
// import { commitSqlImport, previewSqlImport } from "./sqlImport";
// import * as inventoryCountDb from "./inventoryCounts";
// import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

// const withRoles = (...roles: WarehouseRole[]) =>
//   protectedProcedure.use(({ ctx, next }) => {
//     const currentRole = String(ctx.user?.role ?? "").trim().toLowerCase();
//     const allowedRoles = roles.map(role => String(role).trim().toLowerCase());
//     // المدير يمتلك كل صلاحيات النظام، حتى لو أضيف إجراء جديد إلى دور محدد لاحقاً.
//     if (!ctx.user || (currentRole !== "admin" && !allowedRoles.includes(currentRole))) {
//       throw new TRPCError({
//         code: "FORBIDDEN",
//         message: "لا تملك الصلاحية المطلوبة لتنفيذ هذه العملية.",
//       });
//     }
//     return next();
//   });

// export const warehouseKeeperProcedure = withRoles("warehouse_keeper", "reviewer", "admin");
// export const dataEntryProcedure = withRoles(
//   "data_entry",
//   "warehouse_keeper",
//   "admin"
// );
// export const reviewerProcedure = withRoles("reviewer", "admin");
// export const administratorProcedure = withRoles("admin");

// // توحيد فحص دور المدير في كل المسارات، خصوصاً بعد بقاء جلسة قديمة في المتصفح.
// const isAdminUser = (user: { role: WarehouseRole }) =>
//   String(user.role).trim().toLowerCase() === "admin";

// async function assertWarehouseAccess(user: { id: number; role: WarehouseRole }, warehouseId: number) {
//   if (isAdminUser(user)) return;
//   const assigned = await warehouseDb.listUserWarehouses(user.id);
//   if (!assigned.some(warehouse => warehouse.id === warehouseId)) {
//     throw new TRPCError({
//       code: "FORBIDDEN",
//       message: "لا تملك صلاحية الوصول إلى هذا المستودع.",
//     });
//   }
// }

// async function getAccessibleWarehouseIds(user: any): Promise<number[] | null> {
//   if (isAdminUser(user)) return null;
//   const assigned = await warehouseDb.listUserWarehouses(user.id);
//   return assigned.map(warehouse => warehouse.id);
// }

// // معاينة التطوير تعرض بيانات حقيقية بلا تسجيل دخول، لذلك تقتصر على
// // الاتصال المحلي (loopback) في غير بيئة الإنتاج، أو تفعيل صريح بالبيئة.
// function assertPreviewAllowed(ctx: { req: any }) {
//   if (process.env.NODE_ENV === "production")
//     throw new TRPCError({ code: "FORBIDDEN" });
//   if (process.env.ALLOW_DEV_PREVIEW === "true") return;
//   const ip = String(
//     ctx.req?.ip || ctx.req?.socket?.remoteAddress || ""
//   ).replace(/^::ffff:/, "");
//   if (!["127.0.0.1", "::1", "localhost"].includes(ip))
//     throw new TRPCError({
//       code: "FORBIDDEN",
//       message:
//         "معاينة التطوير متاحة من الجهاز المحلي فقط. فعّل ALLOW_DEV_PREVIEW=true صراحة إذا كنت تعرف ما تفعل.",
//     });
// }

// export const appRouter = router({
//   system: systemRouter,
//   auth: router({
//     me: publicProcedure.query(opts => opts.ctx.user),
//     assignedWarehouses: protectedProcedure.query(({ ctx }) =>
//       warehouseDb.listUserWarehouses(ctx.user.id)
//     ),
//     loginWarehouses: publicProcedure.query(async () => {
//       const warehouses = await warehouseDb.listWarehouses("", 500);
//       return warehouses.filter(warehouse => warehouse.isActive);
//     }),
//     logout: publicProcedure.mutation(({ ctx }) => {
//       ctx.res.clearCookie(COOKIE_NAME, {
//         ...getSessionCookieOptions(ctx.req),
//         maxAge: -1,
//       });
//       return { success: true } as const;
//     }),
//     passwordLogin: publicProcedure
//       .input(
//         z.object({
//           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
//           password: z.string().min(1).max(128),
//           warehouseId: z.number().int().positive(),
//         })
//       )
//       .mutation(async ({ ctx, input }) => {
//         const username = normalizeUsername(input.username);
//         const clientIp = ctx.req.ip || ctx.req.socket.remoteAddress || "unknown";
//         const rateLimitKey = `${clientIp}:${username}`;
//         if (isLocalLoginBlocked(rateLimitKey))
//           throw new TRPCError({
//             code: "TOO_MANY_REQUESTS",
//             message: "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا.",
//           });

//         const credential = await warehouseDb.getUserCredentialByUsername(username);
//         const validPassword = await verifyLocalPassword(
//           input.password,
//           credential?.passwordHash
//         );
//         if (!credential || !validPassword) {
//           const blocked = recordLocalLoginFailure(rateLimitKey);
//           throw new TRPCError({
//             code: blocked ? "TOO_MANY_REQUESTS" : "UNAUTHORIZED",
//             message: blocked
//               ? "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا."
//               : "اسم المستخدم أو كلمة المرور غير صحيحة.",
//           });
//         }

//         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
//         if (!warehouse || !warehouse.isActive)
//           throw new TRPCError({
//             code: "BAD_REQUEST",
//             message: "المستودع المحدد غير موجود أو غير نشط.",
//           });
//         const assignedWarehouses = await warehouseDb.listUserWarehouses(credential.id);
//         if (
//           credential.role !== "admin" &&
//           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
//         )
//           throw new TRPCError({
//             code: "FORBIDDEN",
//             message: "لا يملك هذا الحساب صلاحية الدخول إلى المستودع المحدد.",
//           });

//         clearLocalLoginFailures(rateLimitKey);
//         const sessionToken = await sdk.createSessionToken(credential.openId, {
//           name: credential.name ?? credential.username ?? `Local user ${credential.id}`,
//           warehouseId: warehouse.id,
//           warehouseName: warehouse.name,
//           authVersion: credential.authVersion,
//         });
//         ctx.res.cookie(
//           COOKIE_NAME,
//           sessionToken,
//           getSessionCookieOptions(ctx.req)
//         );
//         await warehouseDb.touchUserLastSignedIn(credential.openId);
//         return {
//           success: true as const,
//           user: {
//             id: credential.id,
//             name: credential.name,
//             role: credential.role,
//             warehouseId: warehouse.id,
//             warehouseName: warehouse.name,
//           },
//         };
//       }),
//     localLogin: publicProcedure
//       .input(
//         z.object({
//           userId: z.number().int().positive(),
//           password: z.string().min(1).max(256),
//           warehouseId: z.number().int().positive(),
//         })
//       )
//       .mutation(async ({ ctx, input }) => {
//         if (!ENV.localDevLoginEnabled)
//           throw new TRPCError({
//             code: "FORBIDDEN",
//             message:
//               "الدخول المحلي غير مفعّل. شغّل المشروع عبر pnpm dev وأضف LOCAL_DEV_LOGIN_ENABLED=true إلى ملف .env.",
//           });
//         if (
//           !ENV.localDevLoginPassword ||
//           input.password !== ENV.localDevLoginPassword
//         )
//           throw new TRPCError({
//             code: "UNAUTHORIZED",
//             message: "كلمة مرور الدخول المحلي غير صحيحة.",
//           });
//         const user = await warehouseDb.getUserById(input.userId);
//         if (!user)
//           throw new TRPCError({
//             code: "NOT_FOUND",
//             message: `لم يُعثر على المستخدم المحلي رقم ${input.userId} في قاعدة البيانات.`,
//           });
//         const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
//         if (!warehouse || !warehouse.isActive)
//           throw new TRPCError({
//             code: "BAD_REQUEST",
//             message: "المستودع المحدد غير موجود أو غير نشط.",
//           });
//         const assignedWarehouses = await warehouseDb.listUserWarehouses(user.id);
//         if (
//           !isAdminUser(user) &&
//           !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
//         )
//           throw new TRPCError({
//             code: "FORBIDDEN",
//             message:
//               "هذا المستخدم غير مسند إلى المستودع المحدد. اطلب من المدير إسناده أولاً.",
//           });
//         const sessionToken = await sdk.createSessionToken(user.openId, {
//           name: user.name ?? `Local user ${user.id}`,
//           warehouseId: warehouse.id,
//           warehouseName: warehouse.name,
//           authVersion: user.authVersion,
//         });
//         ctx.res.cookie(
//           COOKIE_NAME,
//           sessionToken,
//           getSessionCookieOptions(ctx.req)
//         );
//         return {
//           success: true,
//           user: {
//             id: user.id,
//             name: user.name,
//             role: user.role,
//             warehouseId: warehouse.id,
//             warehouseName: warehouse.name,
//           },
//         } as const;
//       }),
//   }),
//   users: router({
//     list: administratorProcedure.query(() => warehouseDb.listUsers()),
//     previewList: publicProcedure.query(({ ctx }) => {
//       assertPreviewAllowed(ctx);
//       return warehouseDb.listUsers();
//     }),
//     updateAccess: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().nonnegative(),
//           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
//           password: z.preprocess(
//             value => (value === "" ? undefined : value),
//             z.string().min(12).max(128).optional()
//           ),
//           role: z.enum(userRoles),
//           warehouseIds: z.array(z.number().int().positive()).max(500),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateUserAccess({ ...input, actorId: ctx.user.id })
//       ),
//     create: administratorProcedure
//       .input(
//         z.object({
//           name: z.string().trim().min(2).max(160),
//           email: z.string().trim().email().optional().or(z.literal("")),
//           username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
//           password: z.string().min(12).max(128),
//           role: z.enum(userRoles),
//           warehouseIds: z.array(z.number().int().positive()).max(500),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createLocalUser({ ...input, actorId: ctx.user.id })
//       ),
//   }),
//   adminAudit: router({
//     list: administratorProcedure
//       .input(
//         z
//           .object({ limit: z.number().int().min(1).max(500).optional() })
//           .optional()
//       )
//       .query(({ input }) => warehouseDb.listAdminAuditLogs(input?.limit)),
//     previewList: publicProcedure
//       .input(
//         z
//           .object({ limit: z.number().int().min(1).max(500).optional() })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listAdminAuditLogs(input?.limit);
//       }),
//   }),
//   warehouse: router({
//     dashboard: protectedProcedure.query(async ({ ctx }) =>
//       warehouseDb.getWarehouseDashboard(
//         await getAccessibleWarehouseIds(ctx.user)
//       )
//     ),
//     previewDashboard: publicProcedure.query(({ ctx }) => {
//       assertPreviewAllowed(ctx);
//       return warehouseDb.getWarehouseDashboard();
//     }),
//     importStatus: administratorProcedure.query(() => ({ permitted: true })),
//     memoReviewAccess: reviewerProcedure.query(() => ({ permitted: true })),
//     memoEntryAccess: dataEntryProcedure.query(() => ({ permitted: true })),
//     stockAccess: warehouseKeeperProcedure.query(() => ({ permitted: true })),
//     alerts: protectedProcedure.query(async ({ ctx }) =>
//       getAlerts(await getAccessibleWarehouseIds(ctx.user))
//     ),
//     backupStatus: administratorProcedure.query(async () => {
//       const db = await warehouseDb.getDb();
//       const lastBackupAt = await getLastBackupAt(db);
//       return { lastBackupAt, overdue: isBackupOverdue(lastBackupAt) };
//     }),
//   }),
//   entities: router({
//     overview: protectedProcedure.query(async ({ ctx }) => {
//       const overview = await warehouseDb.getEntitiesOverview();
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       return allowed === null
//         ? overview
//         : {
//             ...overview,
//             warehouses: overview.warehouses.filter(row =>
//               allowed.includes(row.id)
//             ),
//           };
//     }),
//     previewOverview: publicProcedure.query(({ ctx }) => {
//       assertPreviewAllowed(ctx);
//       return warehouseDb.getEntitiesOverview();
//     }),
//     listWarehouses: protectedProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(500).optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listWarehouses(input?.search, input?.limit);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : rows.filter(row => allowed.includes(row.id));
//       }),
//     previewListWarehouses: publicProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(500).optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listWarehouses(input?.search, input?.limit);
//       }),
//     listParties: protectedProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(5000).optional(),
//           })
//           .optional()
//       )
//       .query(({ input }) =>
//         warehouseDb.listParties(input?.search, input?.limit ?? 5000)
//       ),
//     previewListParties: publicProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(5000).optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listParties(input?.search, input?.limit ?? 5000);
//       }),
//     createWarehouse: administratorProcedure
//       .input(
//         z.object({
//           code: z.string().trim().min(1).max(64),
//           name: z.string().trim().min(1).max(255),
//           // kind: z.enum(["central", "branch", "storage"]),
//           kind: z.enum(["central", "branch", "storage"]).nullable(),
//           notes: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createWarehouse(input, ctx.user.id)
//       ),
//     updateWarehouse: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().positive(),
//           code: z.string().trim().min(1).max(64),
//           name: z.string().trim().min(1).max(255),
//           // kind: z.enum(["central", "branch", "storage"]),
//           kind: z.enum(["central", "branch", "storage"]).nullable(),
//           notes: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateWarehouse(input.id, input, ctx.user.id)
//       ),
//     deactivateWarehouse: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deactivateWarehouse(input.id, ctx.user.id)
//       ),
//     deleteWarehouse: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deleteWarehouse(input.id, ctx.user.id)
//       ),
//     createParty: administratorProcedure
//       .input(
//         z.object({
//           legacyNumber: z.string().trim().max(64).optional(),
//           name: z.string().trim().min(1).max(255),
//           type: z.enum(["supplier", "recipient", "both", "internal"]),
//           phone: z.string().trim().max(64).optional(),
//           address: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createParty(input, ctx.user.id)
//       ),
//     updateParty: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().positive(),
//           legacyNumber: z.string().trim().max(64).optional(),
//           name: z.string().trim().min(1).max(255),
//           type: z.enum(["supplier", "recipient", "both", "internal"]),
//           phone: z.string().trim().max(64).optional(),
//           address: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateParty(input.id, input, ctx.user.id)
//       ),
//     deactivateParty: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deactivateParty(input.id, ctx.user.id)
//       ),
//     listColleges: protectedProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(500).optional(),
//           })
//           .optional()
//       )
//       .query(({ input }) =>
//         warehouseDb.listColleges(input?.search, input?.limit)
//       ),
//     previewListColleges: publicProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(500).optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listColleges(input?.search, input?.limit);
//       }),
//     createCollege: administratorProcedure
//       .input(
//         z.object({
//           code: z.string().trim().max(64).optional(),
//           name: z.string().trim().min(1).max(255),
//           notes: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createCollege(input, ctx.user.id)
//       ),
//     updateCollege: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().positive(),
//           code: z.string().trim().max(64).optional(),
//           name: z.string().trim().min(1).max(255),
//           notes: z.string().trim().max(5000).optional(),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateCollege(input.id, input, ctx.user.id)
//       ),
//     deactivateCollege: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deactivateCollege(input.id, ctx.user.id)
//       ),
//   }),
//   memos: router({
//     list: protectedProcedure
//       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listMemos(input.type);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
//       }),
//     previewList: publicProcedure
//       .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listMemos(input.type);
//       }),
//     nextSerialNumber: protectedProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           classification: z.enum([
//             "purchase",
//             "adjustment",
//             "transfer",
//             "return",
//           ]),
//           folderNumber: z.string().trim().max(64).optional(),
//         })
//       )
//       .query(({ input }) =>
//         warehouseDb.getNextMemoSerialNumber(
//           input.type,
//           input.classification,
//           input.folderNumber
//         )
//       ),
//     previewNextSerialNumber: publicProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           classification: z.enum([
//             "purchase",
//             "adjustment",
//             "transfer",
//             "return",
//           ]),
//           folderNumber: z.string().trim().max(64).optional(),
//         })
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getNextMemoSerialNumber(
//           input.type,
//           input.classification,
//           input.folderNumber
//         );
//       }),
//     nextMemoId: protectedProcedure.query(() => warehouseDb.getNextMemoId()),
//     previewNextMemoId: publicProcedure.query(({ ctx }) => {
//       assertPreviewAllowed(ctx);
//       return warehouseDb.getNextMemoId();
//     }),
//     create: dataEntryProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           classification: z.enum([
//             "purchase",
//             "adjustment",
//             "transfer",
//             "return",
//           ]),
//           memoNumber: z.string().trim().min(1).max(64),
//           warehouseId: z.number().int().positive(),
//           partyId: z.number().int().positive().optional(),
//           folderNumber: z.string().trim().max(64).optional(),
//           orderNumber: z.string().trim().max(128).optional(),
//           orderDate: z.date().optional(),
//           invoiceNumber: z.string().trim().max(128).optional(),
//           invoiceDate: z.date().optional(),
//           referenceNumber: z.string().trim().max(128).optional(),
//           memoDate: z.date(),
//           notes: z.string().trim().max(5000).optional(),
//           items: z
//             .array(
//               z.object({
//                 materialId: z.number().int().positive(),
//                 quantity: z.number().positive(),
//                 unitPrice: z.number().min(0).optional(),
//                 notes: z.string().trim().max(2000).optional(),
//               })
//             )
//             .min(1),
//         })
//       )
//       .mutation(async ({ ctx, input }) => {
//         let warehouseId = input.warehouseId;
//         if (ctx.user.role !== "admin") {
//           const assigned = await warehouseDb.listUserWarehouses(ctx.user.id);
//           const sessionWarehouseId = (ctx.user as { warehouseId?: number | null }).warehouseId;
//           const assignedWarehouseId =
//             sessionWarehouseId && assigned.some(row => row.id === sessionWarehouseId)
//               ? sessionWarehouseId
//               : assigned.length === 1
//                 ? assigned[0].id
//                 : null;
//           if (!assignedWarehouseId) {
//             throw new TRPCError({
//               code: "FORBIDDEN",
//               message: "لا يوجد مستودع واحد مسند إلى حسابك. اطلب من المدير إسناد المستودع.",
//             });
//           }
//           if (input.warehouseId !== assignedWarehouseId) {
//             throw new TRPCError({
//               code: "FORBIDDEN",
//               message: "لا يمكنك إنشاء مذكرة على مستودع غير مستودعك المسند.",
//             });
//           }
//           warehouseId = assignedWarehouseId;
//         }
//         await assertWarehouseAccess(ctx.user, warehouseId);
//         return warehouseDb.createMemo({
//           ...input,
//           warehouseId,
//           createdBy: ctx.user.id,
//         });
//       }),
//     details: protectedProcedure
//       .input(z.object({ id: z.number().int().nonnegative() }))
//       .query(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.id);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return memo;
//       }),
//     detailsByNumber: protectedProcedure
//       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
//       .query(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetailsByNumber(input.memoNumber);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return memo;
//       }),
//     update: dataEntryProcedure
//       .input(
//         z.object({
//           id: z.number().int().nonnegative(),
//           classification: z.enum([
//             "purchase",
//             "adjustment",
//             "transfer",
//             "return",
//           ]),
//           memoNumber: z.string().trim().min(1).max(64),
//           warehouseId: z.number().int().positive(),
//           partyId: z.number().int().positive().optional(),
//           folderNumber: z.string().trim().max(64).optional(),
//           orderNumber: z.string().trim().max(128).optional(),
//           orderDate: z.date().optional(),
//           invoiceNumber: z.string().trim().max(128).optional(),
//           invoiceDate: z.date().optional(),
//           referenceNumber: z.string().trim().max(128).optional(),
//           memoDate: z.date(),
//           notes: z.string().trim().max(5000).optional(),
//           items: z
//             .array(
//               z.object({
//                 materialId: z.number().int().positive(),
//                 quantity: z.number().positive(),
//                 unitPrice: z.number().min(0).optional(),
//                 notes: z.string().trim().max(2000).optional(),
//               })
//             )
//             .min(1),
//         })
//       )
//       .mutation(async ({ ctx, input }) => {
//         await assertWarehouseAccess(ctx.user, input.warehouseId);
//         const existing = await warehouseDb.getMemoDetails(input.id);
//         await assertWarehouseAccess(ctx.user, existing.warehouseId);
//         // أمين السر (warehouse_keeper): شهر تقويمي واحد من إنشاء المذكرة فقط.
//         // admin وdata_entry بلا حدّ؛ reviewer وuser ممنوعان أصلًا من هذا الإجراء.
//         if (!canEditMemo(ctx.user.role, existing.createdAt)) {
//           throw new TRPCError({
//             code: "FORBIDDEN",
//             message:
//               "انتهت مهلة تعديل هذه المذكرة لأمين السر (شهر واحد من تاريخ إنشائها). يمكن للإدارة أو إدخال البيانات إجراء التعديل.",
//           });
//         }
//         return warehouseDb.updateMemo({ ...input, updatedBy: ctx.user.id });
//       }),
//     previewDetails: publicProcedure
//       .input(z.object({ id: z.number().int().nonnegative() }))
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMemoDetails(input.id);
//       }),
//     previewDetailsByNumber: publicProcedure
//       .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMemoDetailsByNumber(input.memoNumber);
//       }),
//     cancel: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.id);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return warehouseDb.cancelMemo(input.id, ctx.user.id);
//       }),
//     approve: reviewerProcedure
//       .input(z.object({ id: z.number().int().nonnegative() }))
//       .mutation(() => {
//         throw new TRPCError({
//           code: "BAD_REQUEST",
//           message: "لم يعد هناك اعتماد منفصل؛ يتم التحقق وترحيل المخزون عند إنشاء المذكرة.",
//         });
//       }),
//     delete: dataEntryProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.id);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return warehouseDb.deleteMemo(input.id, ctx.user.id, ctx.user.role);
//       }),
//   }),
//   finance: router({
//     entries: protectedProcedure.query(async ({ ctx }) => {
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       return warehouseDb.listFinancialEntries(allowed);
//     }),
//     reconciliationSummary: protectedProcedure.query(async ({ ctx }) => {
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       return warehouseDb.listFinanceReconciliationSummary(allowed);
//     }),
//     coordinationIncoming: protectedProcedure.query(async ({ ctx }) => {
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       return warehouseDb.listCoordinationIncoming(allowed);
//     }),
//     reconcileAll: reviewerProcedure.mutation(async ({ ctx }) => {
//       const allowed = await getAccessibleWarehouseIds(ctx.user);
//       const memos = [
//         ...(await warehouseDb.listMemos("inbound")),
//         ...(await warehouseDb.listMemos("outbound")),
//       ].filter(memo => memo.status !== "cancelled" && (allowed === null || allowed.includes(memo.warehouseId)));
//       let matched = 0;
//       let mismatch = 0;
//       let notFound = 0;
//       for (const memo of memos) {
//         const result = await warehouseDb.reconcileMemo(memo.id, ctx.user.id);
//         if (result.status === "matched") matched += 1;
//         else if (result.status === "mismatch") mismatch += 1;
//         else if (result.status === "not_found") notFound += 1;
//       }
//       return { total: memos.length, matched, mismatch, notFound };
//     }),
//     validateImport: administratorProcedure
//       .input(z.object({
//         base64: z.string().min(1).max(40_000_000),
//         filename: z.string().trim().max(255).optional(),
//       }))
//       .mutation(({ input }) => validateFinancialWorkbook(input.base64, input.filename)),
//     commitImport: administratorProcedure
//       .input(z.object({
//         base64: z.string().min(1).max(40_000_000),
//         filename: z.string().trim().min(1).max(255),
//       }))
//       .mutation(({ ctx, input }) =>
//         commitFinancialWorkbook({ ...input, createdBy: ctx.user.id })
//       ),
//     reconciliation: protectedProcedure
//       .input(z.object({ memoId: z.number().int().nonnegative() }))
//       .query(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.memoId);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return warehouseDb.getMemoReconciliation(input.memoId);
//       }),
//     reconcile: reviewerProcedure
//       .input(z.object({ memoId: z.number().int().nonnegative() }))
//       .mutation(async ({ ctx, input }) => {
//         const memo = await warehouseDb.getMemoDetails(input.memoId);
//         await assertWarehouseAccess(ctx.user, memo.warehouseId);
//         return warehouseDb.reconcileMemo(input.memoId, ctx.user.id);
//       }),
//   }),
//   statistics: router({
//     dashboard: warehouseKeeperProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) =>
//         warehouseDb.getWarehouseStatistics({
//           ...(input ?? {}),
//           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
//         })
//       ),
//     previewDashboard: publicProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getWarehouseStatistics(input ?? {});
//       }),
//     deliveredQuantity: warehouseKeeperProcedure
//       .input(
//         z
//           .object({
//             partyId: z.number().int().positive().optional(),
//             materialId: z.number().int().positive().optional(),
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) =>
//         warehouseDb.getDeliveredQuantityStatistics({
//           ...(input ?? {}),
//           allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
//         })
//       ),
//     previewDeliveredQuantity: publicProcedure
//       .input(
//         z
//           .object({
//             partyId: z.number().int().positive().optional(),
//             materialId: z.number().int().positive().optional(),
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getDeliveredQuantityStatistics(input ?? {});
//       }),
//     materialWarehouseBalance: warehouseKeeperProcedure
//       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
//       .query(async ({ ctx, input }) => {
//         if (input.warehouseId) await assertWarehouseAccess(ctx.user, input.warehouseId);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return warehouseDb.getMaterialWarehouseBalance({ ...input, allowedWarehouseIds: allowed });
//       }),
//     previewMaterialWarehouseBalance: publicProcedure
//       .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
//       .query(async ({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMaterialWarehouseBalance(input);
//       }),
//     materialWarehouseCostEstimate: warehouseKeeperProcedure
//       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
//       .query(async ({ ctx, input }) => {
//         await assertWarehouseAccess(ctx.user, input.warehouseId);
//         return warehouseDb.getMaterialWarehouseCostEstimate(input);
//       }),
//     previewMaterialWarehouseCostEstimate: publicProcedure
//       .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
//       .query(async ({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMaterialWarehouseCostEstimate(input);
//       }),
//   }),
//   reports: router({
//     journalLines: protectedProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           fromDate: z.date().optional(),
//           toDate: z.date().optional(),
//         })
//       )
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listJournalLines(input);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
//       }),
//     previewJournalLines: publicProcedure
//       .input(
//         z.object({
//           type: z.enum(["inbound", "outbound"]),
//           fromDate: z.date().optional(),
//           toDate: z.date().optional(),
//         })
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listJournalLines(input);
//       }),
//   }),
//   inventory: router({
//     countMaterials: warehouseKeeperProcedure
//       .input(z.object({ warehouseId: z.number().int().positive() }))
//       .query(async ({ ctx, input }) => {
//         await assertWarehouseAccess(ctx.user, input.warehouseId);
//         return inventoryCountDb.listInventoryCountMaterials(input.warehouseId);
//       }),
//     counts: warehouseKeeperProcedure.query(async ({ ctx }) =>
//       inventoryCountDb.listInventoryCounts(await getAccessibleWarehouseIds(ctx.user))
//     ),
//     createCount: warehouseKeeperProcedure
//       .input(z.object({
//         warehouseId: z.number().int().positive(),
//         countDate: z.coerce.date(),
//         notes: z.string().trim().max(5000).optional(),
//         items: z.array(z.object({
//           materialId: z.number().int().positive(),
//           actualQuantity: z.string().regex(/^\d+(\.\d{1,3})?$/),
//           notes: z.string().trim().max(2000).optional(),
//         })).min(1),
//       }))
//       .mutation(async ({ ctx, input }) => {
//         await assertWarehouseAccess(ctx.user, input.warehouseId);
//         return inventoryCountDb.createInventoryCount({ ...input, createdBy: ctx.user.id });
//       }),
//     submitCount: warehouseKeeperProcedure
//       .input(z.object({ countId: z.number().int().positive() }))
//       .mutation(({ ctx, input }) => inventoryCountDb.submitInventoryCount(input.countId, ctx.user.id)),
//     approveCount: reviewerProcedure
//       .input(z.object({ countId: z.number().int().positive() }))
//       .mutation(({ ctx, input }) => inventoryCountDb.approveInventoryCount(input.countId, ctx.user.id)),
//     listBalances: protectedProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//             search: z.string().trim().max(160).optional(),
//             limit: z.number().int().min(1).max(100).optional(),
//             offset: z.number().int().min(0).optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listInventoryBalancePage(input);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : { ...rows, rows: rows.rows.filter(row => allowed.includes(row.warehouseId)) };
//       }),
//     previewBalances: publicProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//             search: z.string().trim().max(160).optional(),
//             limit: z.number().int().min(1).max(100).optional(),
//             offset: z.number().int().min(0).optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listInventoryBalancePage(input);
//       }),
//     reportBalances: protectedProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//             search: z.string().trim().max(160).optional(),
//             onlyMoved: z.boolean().optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) => {
//         const rows = await warehouseDb.listInventoryBalances(input);
//         const allowed = await getAccessibleWarehouseIds(ctx.user);
//         return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
//       }),
//     previewReportBalances: publicProcedure
//       .input(
//         z
//           .object({
//             fromDate: z.date().optional(),
//             toDate: z.date().optional(),
//             search: z.string().trim().max(160).optional(),
//             onlyMoved: z.boolean().optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listInventoryBalances(input);
//       }),
//     materialCard: protectedProcedure
//       .input(
//         z.object({
//           materialId: z.number().int().positive(),
//           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
//           warehouseId: z.number().int().positive().optional(),
//           partyId: z.number().int().positive().nullable().optional(),
//         })
//       )
//       .query(async ({ ctx, input }) => {
//         const allowedWarehouseIds = await getAccessibleWarehouseIds(ctx.user);
//         if (input.warehouseId !== undefined) {
//           await assertWarehouseAccess(ctx.user, input.warehouseId);
//           return warehouseDb.getMaterialCard({ ...input, warehouseIds: [input.warehouseId] });
//         }
//         if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
//           throw new TRPCError({ code: "FORBIDDEN", message: "لا يوجد مستودع مسند إليك لعرض بطاقة المادة." });
//         return warehouseDb.getMaterialCard({ ...input, warehouseIds: allowedWarehouseIds ?? undefined });
//       }),
//     previewMaterialCard: publicProcedure
//       .input(
//         z.object({
//           materialId: z.number().int().positive(),
//           materialIds: z.array(z.number().int().positive()).max(1000).optional(),
//           warehouseId: z.number().int().positive().optional(),
//           partyId: z.number().int().positive().nullable().optional(),
//         })
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.getMaterialCard(input);
//       }),
//   }),
//   imports: router({
//     validate: administratorProcedure
//       .input(
//         z.object({
//           category: z.enum(importCategories),
//           base64: z.string().min(1).max(40_000_000),
//         })
//       )
//       .mutation(({ input }) => validateWorkbook(input.category, input.base64)),
//     validateMemos: administratorProcedure
//       .input(
//         z.object({
//           headerBase64: z.string().min(1).max(40_000_000),
//           itemBase64: z.string().min(1).max(40_000_000),
//         })
//       )
//       .mutation(({ input }) =>
//         validateMemoWorkbooks(input.headerBase64, input.itemBase64)
//       ),
//     commit: administratorProcedure
//       .input(
//         z.object({
//           category: z.enum(importCategories),
//           base64: z.string().min(1).max(40_000_000),
//           filename: z.string().trim().min(1).max(255),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         commitCumulativeImport({ ...input, createdBy: ctx.user.id })
//       ),
//     previewSql: administratorProcedure
//       .input(z.object({ base64: z.string().min(1).max(40_000_000) }))
//       .mutation(({ input }) => previewSqlImport(input.base64)),
//     commitSql: administratorProcedure
//       .input(
//         z.object({
//           base64: z.string().min(1).max(40_000_000),
//           filename: z.string().trim().min(1).max(255),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         commitSqlImport({ ...input, createdBy: ctx.user.id })
//       ),
//     commitMemos: administratorProcedure
//       .input(
//         z.object({
//           headerBase64: z.string().min(1).max(40_000_000),
//           itemBase64: z.string().min(1).max(40_000_000),
//           headerFilename: z.string().trim().min(1).max(255),
//           itemFilename: z.string().trim().min(1).max(255),
//           source: z.enum(["SRC", "CST"]),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         commitLinkedMemoImport({ ...input, createdBy: ctx.user.id })
//       ),
//   }),
//   materials: router({
//     page: protectedProcedure
//       .input(z.object({
//         search: z.string().max(160).optional(),
//         page: z.number().int().min(1).optional(),
//         pageSize: z.number().int().min(1).max(100).optional(),
//       }).optional())
//       .query(({ input }) =>
//         warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20)
//       ),
//     previewPage: publicProcedure
//       .input(z.object({
//         search: z.string().max(160).optional(),
//         page: z.number().int().min(1).optional(),
//         pageSize: z.number().int().min(1).max(100).optional(),
//       }).optional())
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20);
//       }),
//     list: protectedProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(5000).optional(),
//             warehouseId: z.number().int().positive().optional(),
//           })
//           .optional()
//       )
//       .query(async ({ ctx, input }) => {
//         if (input?.warehouseId)
//           await assertWarehouseAccess(ctx.user, input.warehouseId);
//         return warehouseDb.listMaterials(
//           input?.search,
//           input?.limit ?? 5000,
//           input?.warehouseId,
//           await getAccessibleWarehouseIds(ctx.user)
//         );
//       }),
//     previewList: publicProcedure
//       .input(
//         z
//           .object({
//             search: z.string().max(160).optional(),
//             limit: z.number().int().min(1).max(5000).optional(),
//             warehouseId: z.number().int().positive().optional(),
//           })
//           .optional()
//       )
//       .query(({ ctx, input }) => {
//         assertPreviewAllowed(ctx);
//         return warehouseDb.listMaterials(
//           input?.search,
//           input?.limit ?? 5000,
//           input?.warehouseId
//         );
//       }),
//     create: administratorProcedure
//       .input(
//         z.object({
//           code: z.string().trim().min(1).max(64),
//           name: z.string().trim().min(1).max(500),
//           description: z.string().trim().max(5000).optional(),
//           unit: z.string().trim().min(1).max(64),
//           barcode: z.string().trim().max(128).optional(),
//           minimumStock: z.number().min(0).max(999999999),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.createMaterial(input, ctx.user.id)
//       ),
//     update: administratorProcedure
//       .input(
//         z.object({
//           id: z.number().int().positive(),
//           code: z.string().trim().min(1).max(64),
//           name: z.string().trim().min(1).max(500),
//           description: z.string().trim().max(5000).optional(),
//           unit: z.string().trim().min(1).max(64),
//           barcode: z.string().trim().max(128).optional(),
//           minimumStock: z.number().min(0).max(999999999),
//         })
//       )
//       .mutation(({ ctx, input }) =>
//         warehouseDb.updateMaterial(input.id, input, ctx.user.id)
//       ),
//     deactivate: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deactivateMaterial(input.id, ctx.user.id)
//       ),
//     delete: administratorProcedure
//       .input(z.object({ id: z.number().int().positive() }))
//       .mutation(({ ctx, input }) =>
//         warehouseDb.deleteMaterial(input.id, ctx.user.id)
//       ),
//   }),
// });

// export type AppRouter = typeof appRouter;




import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { canEditMemo } from "@shared/memoEditWindow";
import { z } from "zod";
import { userRoles, WarehouseRole } from "../drizzle/schema";
import * as warehouseDb from "./db";
import {
  commitCumulativeImport,
  commitLinkedMemoImport,
} from "./cumulativeImport";
import {
  importCategories,
  validateMemoWorkbooks,
  validateWorkbook,
} from "./importValidator";
import {
  commitFinancialWorkbook,
  validateFinancialWorkbook,
} from "./financialImport";
import { getSessionCookieOptions } from "./_core/cookies";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";
import {
  clearLocalLoginFailures,
  isValidUsername,
  isLocalLoginBlocked,
  normalizeUsername,
  recordLocalLoginFailure,
  verifyLocalPassword,
} from "./localAuth";
import { systemRouter } from "./_core/systemRouter";
import { getAlerts } from "./alerts";
import { getLastBackupAt, isBackupOverdue } from "./backup";
import { commitSqlImport, previewSqlImport } from "./sqlImport";
import * as inventoryCountDb from "./inventoryCounts";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";

const withRoles = (...roles: WarehouseRole[]) =>
  protectedProcedure.use(({ ctx, next }) => {
    const currentRole = String(ctx.user?.role ?? "").trim().toLowerCase();
    const allowedRoles = roles.map(role => String(role).trim().toLowerCase());
    // المدير يمتلك كل صلاحيات النظام، حتى لو أضيف إجراء جديد إلى دور محدد لاحقاً.
    if (!ctx.user || (currentRole !== "admin" && !allowedRoles.includes(currentRole))) {
      throw new TRPCError({
        code: "FORBIDDEN",
        message: "لا تملك الصلاحية المطلوبة لتنفيذ هذه العملية.",
      });
    }
    return next();
  });

export const warehouseKeeperProcedure = withRoles("warehouse_keeper", "reviewer", "admin");
export const dataEntryProcedure = withRoles(
  "data_entry",
  "warehouse_keeper",
  "admin"
);
export const reviewerProcedure = withRoles("reviewer", "admin");
export const administratorProcedure = withRoles("admin");

// توحيد فحص دور المدير في كل المسارات، خصوصاً بعد بقاء جلسة قديمة في المتصفح.
const isAdminUser = (user: { role: WarehouseRole }) =>
  String(user.role).trim().toLowerCase() === "admin";

async function assertWarehouseAccess(user: { id: number; role: WarehouseRole }, warehouseId: number) {
  if (isAdminUser(user)) return;
  const assigned = await warehouseDb.listUserWarehouses(user.id);
  if (!assigned.some(warehouse => warehouse.id === warehouseId)) {
    throw new TRPCError({
      code: "FORBIDDEN",
      message: "لا تملك صلاحية الوصول إلى هذا المستودع.",
    });
  }
}

async function getAccessibleWarehouseIds(user: any): Promise<number[] | null> {
  if (isAdminUser(user)) return null;
  const assigned = await warehouseDb.listUserWarehouses(user.id);
  return assigned.map(warehouse => warehouse.id);
}

// معاينة التطوير تعرض بيانات حقيقية بلا تسجيل دخول، لذلك تقتصر على
// الاتصال المحلي (loopback) في غير بيئة الإنتاج، أو تفعيل صريح بالبيئة.
function assertPreviewAllowed(ctx: { req: any }) {
  if (process.env.NODE_ENV === "production")
    throw new TRPCError({ code: "FORBIDDEN" });
  if (process.env.ALLOW_DEV_PREVIEW === "true") return;
  const ip = String(
    ctx.req?.ip || ctx.req?.socket?.remoteAddress || ""
  ).replace(/^::ffff:/, "");
  if (!["127.0.0.1", "::1", "localhost"].includes(ip))
    throw new TRPCError({
      code: "FORBIDDEN",
      message:
        "معاينة التطوير متاحة من الجهاز المحلي فقط. فعّل ALLOW_DEV_PREVIEW=true صراحة إذا كنت تعرف ما تفعل.",
    });
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    assignedWarehouses: protectedProcedure.query(({ ctx }) =>
      warehouseDb.listUserWarehouses(ctx.user.id)
    ),
    loginWarehouses: publicProcedure.query(async () => {
      const warehouses = await warehouseDb.listWarehouses("", 500);
      return warehouses.filter(warehouse => warehouse.isActive);
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie(COOKIE_NAME, {
        ...getSessionCookieOptions(ctx.req),
        maxAge: -1,
      });
      return { success: true } as const;
    }),
    passwordLogin: publicProcedure
      .input(
        z.object({
          username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
          password: z.string().min(1).max(128),
          warehouseId: z.number().int().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const username = normalizeUsername(input.username);
        const clientIp = ctx.req.ip || ctx.req.socket.remoteAddress || "unknown";
        const rateLimitKey = `${clientIp}:${username}`;
        if (isLocalLoginBlocked(rateLimitKey))
          throw new TRPCError({
            code: "TOO_MANY_REQUESTS",
            message: "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا.",
          });

        const credential = await warehouseDb.getUserCredentialByUsername(username);
        const validPassword = await verifyLocalPassword(
          input.password,
          credential?.passwordHash
        );
        if (!credential || !validPassword) {
          const blocked = recordLocalLoginFailure(rateLimitKey);
          throw new TRPCError({
            code: blocked ? "TOO_MANY_REQUESTS" : "UNAUTHORIZED",
            message: blocked
              ? "محاولات دخول كثيرة. انتظر 15 دقيقة ثم حاول مجددًا."
              : "اسم المستخدم أو كلمة المرور غير صحيحة.",
          });
        }

        const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
        if (!warehouse || !warehouse.isActive)
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "المستودع المحدد غير موجود أو غير نشط.",
          });
        const assignedWarehouses = await warehouseDb.listUserWarehouses(credential.id);
        if (
          credential.role !== "admin" &&
          !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
        )
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "لا يملك هذا الحساب صلاحية الدخول إلى المستودع المحدد.",
          });

        clearLocalLoginFailures(rateLimitKey);
        const sessionToken = await sdk.createSessionToken(credential.openId, {
          name: credential.name ?? credential.username ?? `Local user ${credential.id}`,
          warehouseId: warehouse.id,
          warehouseName: warehouse.name,
          authVersion: credential.authVersion,
        });
        ctx.res.cookie(
          COOKIE_NAME,
          sessionToken,
          getSessionCookieOptions(ctx.req)
        );
        await warehouseDb.touchUserLastSignedIn(credential.openId);
        return {
          success: true as const,
          user: {
            id: credential.id,
            name: credential.name,
            role: credential.role,
            warehouseId: warehouse.id,
            warehouseName: warehouse.name,
          },
        };
      }),
    localLogin: publicProcedure
      .input(
        z.object({
          userId: z.number().int().positive(),
          password: z.string().min(1).max(256),
          warehouseId: z.number().int().positive(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!ENV.localDevLoginEnabled)
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "الدخول المحلي غير مفعّل. شغّل المشروع عبر pnpm dev وأضف LOCAL_DEV_LOGIN_ENABLED=true إلى ملف .env.",
          });
        if (
          !ENV.localDevLoginPassword ||
          input.password !== ENV.localDevLoginPassword
        )
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "كلمة مرور الدخول المحلي غير صحيحة.",
          });
        const user = await warehouseDb.getUserById(input.userId);
        if (!user)
          throw new TRPCError({
            code: "NOT_FOUND",
            message: `لم يُعثر على المستخدم المحلي رقم ${input.userId} في قاعدة البيانات.`,
          });
        const warehouse = await warehouseDb.getWarehouseById(input.warehouseId);
        if (!warehouse || !warehouse.isActive)
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "المستودع المحدد غير موجود أو غير نشط.",
          });
        const assignedWarehouses = await warehouseDb.listUserWarehouses(user.id);
        if (
          !isAdminUser(user) &&
          !assignedWarehouses.some(assigned => assigned.id === warehouse.id)
        )
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "هذا المستخدم غير مسند إلى المستودع المحدد. اطلب من المدير إسناده أولاً.",
          });
        const sessionToken = await sdk.createSessionToken(user.openId, {
          name: user.name ?? `Local user ${user.id}`,
          warehouseId: warehouse.id,
          warehouseName: warehouse.name,
          authVersion: user.authVersion,
        });
        ctx.res.cookie(
          COOKIE_NAME,
          sessionToken,
          getSessionCookieOptions(ctx.req)
        );
        return {
          success: true,
          user: {
            id: user.id,
            name: user.name,
            role: user.role,
            warehouseId: warehouse.id,
            warehouseName: warehouse.name,
          },
        } as const;
      }),
  }),
  users: router({
    list: administratorProcedure.query(() => warehouseDb.listUsers()),
    previewList: publicProcedure.query(({ ctx }) => {
      assertPreviewAllowed(ctx);
      return warehouseDb.listUsers();
    }),
    updateAccess: administratorProcedure
      .input(
        z.object({
          id: z.number().int().nonnegative(),
          username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
          password: z.preprocess(
            value => (value === "" ? undefined : value),
            z.string().min(12).max(128).optional()
          ),
          role: z.enum(userRoles),
          warehouseIds: z.array(z.number().int().positive()).max(500),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.updateUserAccess({ ...input, actorId: ctx.user.id })
      ),
    create: administratorProcedure
      .input(
        z.object({
          name: z.string().trim().min(2).max(160),
          email: z.string().trim().email().optional().or(z.literal("")),
          username: z.string().trim().refine(isValidUsername, "اسم المستخدم غير صالح."),
          password: z.string().min(12).max(128),
          role: z.enum(userRoles),
          warehouseIds: z.array(z.number().int().positive()).max(500),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.createLocalUser({ ...input, actorId: ctx.user.id })
      ),
  }),
  adminAudit: router({
    list: administratorProcedure
      .input(
        z
          .object({ limit: z.number().int().min(1).max(500).optional() })
          .optional()
      )
      .query(({ input }) => warehouseDb.listAdminAuditLogs(input?.limit)),
    previewList: publicProcedure
      .input(
        z
          .object({ limit: z.number().int().min(1).max(500).optional() })
          .optional()
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listAdminAuditLogs(input?.limit);
      }),
  }),
  warehouse: router({
    dashboard: protectedProcedure.query(async ({ ctx }) =>
      warehouseDb.getWarehouseDashboard(
        await getAccessibleWarehouseIds(ctx.user)
      )
    ),
    previewDashboard: publicProcedure.query(({ ctx }) => {
      assertPreviewAllowed(ctx);
      return warehouseDb.getWarehouseDashboard();
    }),
    importStatus: administratorProcedure.query(() => ({ permitted: true })),
    memoReviewAccess: reviewerProcedure.query(() => ({ permitted: true })),
    memoEntryAccess: dataEntryProcedure.query(() => ({ permitted: true })),
    stockAccess: warehouseKeeperProcedure.query(() => ({ permitted: true })),
    alerts: protectedProcedure.query(async ({ ctx }) =>
      getAlerts(await getAccessibleWarehouseIds(ctx.user))
    ),
    backupStatus: administratorProcedure.query(async () => {
      const db = await warehouseDb.getDb();
      const lastBackupAt = await getLastBackupAt(db);
      return { lastBackupAt, overdue: isBackupOverdue(lastBackupAt) };
    }),
  }),
  entities: router({
    overview: protectedProcedure.query(async ({ ctx }) => {
      const overview = await warehouseDb.getEntitiesOverview();
      const allowed = await getAccessibleWarehouseIds(ctx.user);
      return allowed === null
        ? overview
        : {
            ...overview,
            warehouses: overview.warehouses.filter(row =>
              allowed.includes(row.id)
            ),
          };
    }),
    previewOverview: publicProcedure.query(({ ctx }) => {
      assertPreviewAllowed(ctx);
      return warehouseDb.getEntitiesOverview();
    }),
    listWarehouses: protectedProcedure
      .input(
        z
          .object({
            search: z.string().max(160).optional(),
            limit: z.number().int().min(1).max(500).optional(),
          })
          .optional()
      )
      .query(async ({ ctx, input }) => {
        const rows = await warehouseDb.listWarehouses(input?.search, input?.limit);
        const allowed = await getAccessibleWarehouseIds(ctx.user);
        return allowed === null ? rows : rows.filter(row => allowed.includes(row.id));
      }),
    previewListWarehouses: publicProcedure
      .input(
        z
          .object({
            search: z.string().max(160).optional(),
            limit: z.number().int().min(1).max(500).optional(),
          })
          .optional()
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listWarehouses(input?.search, input?.limit);
      }),
    listParties: protectedProcedure
      .input(
        z
          .object({
            search: z.string().max(160).optional(),
            limit: z.number().int().min(1).max(5000).optional(),
          })
          .optional()
      )
      .query(({ input }) =>
        warehouseDb.listParties(input?.search, input?.limit ?? 5000)
      ),
    previewListParties: publicProcedure
      .input(
        z
          .object({
            search: z.string().max(160).optional(),
            limit: z.number().int().min(1).max(5000).optional(),
          })
          .optional()
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listParties(input?.search, input?.limit ?? 5000);
      }),
    createWarehouse: administratorProcedure
      .input(
        z.object({
          code: z.string().trim().min(1).max(64),
          name: z.string().trim().min(1).max(255),
          // kind: z.enum(["central", "branch", "storage"]),
          kind: z.enum(["central", "branch", "storage"]).nullable(),
          notes: z.string().trim().max(5000).optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.createWarehouse(input, ctx.user.id)
      ),
    updateWarehouse: administratorProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          code: z.string().trim().min(1).max(64),
          name: z.string().trim().min(1).max(255),
          // kind: z.enum(["central", "branch", "storage"]),
          kind: z.enum(["central", "branch", "storage"]).nullable(),
          notes: z.string().trim().max(5000).optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.updateWarehouse(input.id, input, ctx.user.id)
      ),
    deactivateWarehouse: administratorProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ ctx, input }) =>
        warehouseDb.deactivateWarehouse(input.id, ctx.user.id)
      ),
    deleteWarehouse: administratorProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ ctx, input }) =>
        warehouseDb.deleteWarehouse(input.id, ctx.user.id)
      ),
    createParty: administratorProcedure
      .input(
        z.object({
          legacyNumber: z.string().trim().max(64).optional(),
          name: z.string().trim().min(1).max(255),
          type: z.enum(["supplier", "recipient", "both", "internal"]),
          phone: z.string().trim().max(64).optional(),
          address: z.string().trim().max(5000).optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.createParty(input, ctx.user.id)
      ),
    updateParty: administratorProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          legacyNumber: z.string().trim().max(64).optional(),
          name: z.string().trim().min(1).max(255),
          type: z.enum(["supplier", "recipient", "both", "internal"]),
          phone: z.string().trim().max(64).optional(),
          address: z.string().trim().max(5000).optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.updateParty(input.id, input, ctx.user.id)
      ),
    deactivateParty: administratorProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ ctx, input }) =>
        warehouseDb.deactivateParty(input.id, ctx.user.id)
      ),
    listColleges: protectedProcedure
      .input(
        z
          .object({
            search: z.string().max(160).optional(),
            limit: z.number().int().min(1).max(500).optional(),
          })
          .optional()
      )
      .query(({ input }) =>
        warehouseDb.listColleges(input?.search, input?.limit)
      ),
    previewListColleges: publicProcedure
      .input(
        z
          .object({
            search: z.string().max(160).optional(),
            limit: z.number().int().min(1).max(500).optional(),
          })
          .optional()
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listColleges(input?.search, input?.limit);
      }),
    createCollege: administratorProcedure
      .input(
        z.object({
          code: z.string().trim().max(64).optional(),
          name: z.string().trim().min(1).max(255),
          notes: z.string().trim().max(5000).optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.createCollege(input, ctx.user.id)
      ),
    updateCollege: administratorProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          code: z.string().trim().max(64).optional(),
          name: z.string().trim().min(1).max(255),
          notes: z.string().trim().max(5000).optional(),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.updateCollege(input.id, input, ctx.user.id)
      ),
    deactivateCollege: administratorProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ ctx, input }) =>
        warehouseDb.deactivateCollege(input.id, ctx.user.id)
      ),
  }),
  memos: router({
    list: protectedProcedure
      .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
      .query(async ({ ctx, input }) => {
        const rows = await warehouseDb.listMemos(input.type);
        const allowed = await getAccessibleWarehouseIds(ctx.user);
        return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
      }),
    previewList: publicProcedure
      .input(z.object({ type: z.enum(["inbound", "outbound"]) }))
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listMemos(input.type);
      }),
    nextSerialNumber: protectedProcedure
      .input(
        z.object({
          type: z.enum(["inbound", "outbound"]),
          classification: z.enum([
            "purchase",
            "adjustment",
            "transfer",
            "return",
          ]),
          folderNumber: z.string().trim().max(64).optional(),
        })
      )
      .query(({ input }) =>
        warehouseDb.getNextMemoSerialNumber(
          input.type,
          input.classification,
          input.folderNumber
        )
      ),
    previewNextSerialNumber: publicProcedure
      .input(
        z.object({
          type: z.enum(["inbound", "outbound"]),
          classification: z.enum([
            "purchase",
            "adjustment",
            "transfer",
            "return",
          ]),
          folderNumber: z.string().trim().max(64).optional(),
        })
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.getNextMemoSerialNumber(
          input.type,
          input.classification,
          input.folderNumber
        );
      }),
    nextMemoId: protectedProcedure.query(() => warehouseDb.getNextMemoId()),
    previewNextMemoId: publicProcedure.query(({ ctx }) => {
      assertPreviewAllowed(ctx);
      return warehouseDb.getNextMemoId();
    }),
    create: dataEntryProcedure
      .input(
        z.object({
          type: z.enum(["inbound", "outbound"]),
          classification: z.enum([
            "purchase",
            "adjustment",
            "transfer",
            "return",
          ]),
          memoNumber: z.string().trim().min(1).max(64),
          warehouseId: z.number().int().positive(),
          partyId: z.number().int().positive().optional(),
          folderNumber: z.string().trim().max(64).optional(),
          orderNumber: z.string().trim().max(128).optional(),
          orderDate: z.date().optional(),
          invoiceNumber: z.string().trim().max(128).optional(),
          invoiceDate: z.date().optional(),
          referenceNumber: z.string().trim().max(128).optional(),
          memoDate: z.date(),
          notes: z.string().trim().max(5000).optional(),
          items: z
            .array(
              z.object({
                materialId: z.number().int().positive(),
                quantity: z.number().positive(),
                unitPrice: z.number().min(0).optional(),
                notes: z.string().trim().max(2000).optional(),
              })
            )
            .min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        let warehouseId = input.warehouseId;
        if (ctx.user.role !== "admin") {
          const assigned = await warehouseDb.listUserWarehouses(ctx.user.id);
          const sessionWarehouseId = (ctx.user as { warehouseId?: number | null }).warehouseId;
          const assignedWarehouseId =
            sessionWarehouseId && assigned.some(row => row.id === sessionWarehouseId)
              ? sessionWarehouseId
              : assigned.length === 1
                ? assigned[0].id
                : null;
          if (!assignedWarehouseId) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "لا يوجد مستودع واحد مسند إلى حسابك. اطلب من المدير إسناد المستودع.",
            });
          }
          if (input.warehouseId !== assignedWarehouseId) {
            throw new TRPCError({
              code: "FORBIDDEN",
              message: "لا يمكنك إنشاء مذكرة على مستودع غير مستودعك المسند.",
            });
          }
          warehouseId = assignedWarehouseId;
        }
        await assertWarehouseAccess(ctx.user, warehouseId);
        return warehouseDb.createMemo({
          ...input,
          warehouseId,
          createdBy: ctx.user.id,
        });
      }),
    details: protectedProcedure
      .input(z.object({ id: z.number().int().nonnegative() }))
      .query(async ({ ctx, input }) => {
        const memo = await warehouseDb.getMemoDetails(input.id);
        await assertWarehouseAccess(ctx.user, memo.warehouseId);
        return memo;
      }),
    detailsByNumber: protectedProcedure
      .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
      .query(async ({ ctx, input }) => {
        const memo = await warehouseDb.getMemoDetailsByNumber(input.memoNumber);
        await assertWarehouseAccess(ctx.user, memo.warehouseId);
        return memo;
      }),
    update: dataEntryProcedure
      .input(
        z.object({
          id: z.number().int().nonnegative(),
          classification: z.enum([
            "purchase",
            "adjustment",
            "transfer",
            "return",
          ]),
          memoNumber: z.string().trim().min(1).max(64),
          warehouseId: z.number().int().positive(),
          partyId: z.number().int().positive().optional(),
          folderNumber: z.string().trim().max(64).optional(),
          orderNumber: z.string().trim().max(128).optional(),
          orderDate: z.date().optional(),
          invoiceNumber: z.string().trim().max(128).optional(),
          invoiceDate: z.date().optional(),
          referenceNumber: z.string().trim().max(128).optional(),
          memoDate: z.date(),
          notes: z.string().trim().max(5000).optional(),
          items: z
            .array(
              z.object({
                materialId: z.number().int().positive(),
                quantity: z.number().positive(),
                unitPrice: z.number().min(0).optional(),
                notes: z.string().trim().max(2000).optional(),
              })
            )
            .min(1),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await assertWarehouseAccess(ctx.user, input.warehouseId);
        const existing = await warehouseDb.getMemoDetails(input.id);
        await assertWarehouseAccess(ctx.user, existing.warehouseId);
        // أمين السر (warehouse_keeper): شهر تقويمي واحد من إنشاء المذكرة فقط.
        // admin وdata_entry بلا حدّ؛ reviewer وuser ممنوعان أصلًا من هذا الإجراء.
        if (!canEditMemo(ctx.user.role, existing.createdAt)) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message:
              "انتهت مهلة تعديل هذه المذكرة لأمين السر (شهر واحد من تاريخ إنشائها). يمكن للإدارة أو إدخال البيانات إجراء التعديل.",
          });
        }
        return warehouseDb.updateMemo({ ...input, updatedBy: ctx.user.id });
      }),
    previewDetails: publicProcedure
      .input(z.object({ id: z.number().int().nonnegative() }))
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.getMemoDetails(input.id);
      }),
    previewDetailsByNumber: publicProcedure
      .input(z.object({ memoNumber: z.string().trim().min(1).max(64) }))
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.getMemoDetailsByNumber(input.memoNumber);
      }),
    cancel: administratorProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        const memo = await warehouseDb.getMemoDetails(input.id);
        await assertWarehouseAccess(ctx.user, memo.warehouseId);
        return warehouseDb.cancelMemo(input.id, ctx.user.id);
      }),
    approve: reviewerProcedure
      .input(z.object({ id: z.number().int().nonnegative() }))
      .mutation(() => {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "لم يعد هناك اعتماد منفصل؛ يتم التحقق وترحيل المخزون عند إنشاء المذكرة.",
        });
      }),
    delete: dataEntryProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(async ({ ctx, input }) => {
        const memo = await warehouseDb.getMemoDetails(input.id);
        await assertWarehouseAccess(ctx.user, memo.warehouseId);
        return warehouseDb.deleteMemo(input.id, ctx.user.id, ctx.user.role);
      }),
  }),
  finance: router({
    entries: protectedProcedure.query(async ({ ctx }) => {
      const allowed = await getAccessibleWarehouseIds(ctx.user);
      return warehouseDb.listFinancialEntries(allowed);
    }),
    reconciliationSummary: protectedProcedure.query(async ({ ctx }) => {
      const allowed = await getAccessibleWarehouseIds(ctx.user);
      return warehouseDb.listFinanceReconciliationSummary(allowed);
    }),
    coordinationIncoming: protectedProcedure.query(async ({ ctx }) => {
      const allowed = await getAccessibleWarehouseIds(ctx.user);
      return warehouseDb.listCoordinationIncoming(allowed);
    }),
    reconcileAll: reviewerProcedure.mutation(async ({ ctx }) => {
      const allowed = await getAccessibleWarehouseIds(ctx.user);
      return warehouseDb.reconcileEligibleFinanceMemos(
        { warehouseIds: allowed },
        ctx.user.id
      );
    }),
    reconcileManual: reviewerProcedure
      .input(z.object({
        financialNumber: z.string().trim().min(1).max(100),
        folderNumber: z.string().trim().min(1).max(100),
        year: z.number().int().min(1900).max(2200),
      }))
      .mutation(async ({ ctx, input }) => {
        const allowed = await getAccessibleWarehouseIds(ctx.user);
        return warehouseDb.reconcileEligibleFinanceMemos(
          { ...input, warehouseIds: allowed },
          ctx.user.id
        );
      }),
    validateImport: administratorProcedure
      .input(z.object({
        base64: z.string().min(1).max(40_000_000),
        filename: z.string().trim().max(255).optional(),
      }))
      .mutation(({ input }) => validateFinancialWorkbook(input.base64, input.filename)),
    commitImport: administratorProcedure
      .input(z.object({
        base64: z.string().min(1).max(40_000_000),
        filename: z.string().trim().min(1).max(255),
      }))
      .mutation(({ ctx, input }) =>
        commitFinancialWorkbook({ ...input, createdBy: ctx.user.id })
      ),
    reconciliation: protectedProcedure
      .input(z.object({ memoId: z.number().int().nonnegative() }))
      .query(async ({ ctx, input }) => {
        const memo = await warehouseDb.getMemoDetails(input.memoId);
        await assertWarehouseAccess(ctx.user, memo.warehouseId);
        return warehouseDb.getMemoReconciliation(input.memoId);
      }),
    reconcile: reviewerProcedure
      .input(z.object({ memoId: z.number().int().nonnegative() }))
      .mutation(async ({ ctx, input }) => {
        const memo = await warehouseDb.getMemoDetails(input.memoId);
        await assertWarehouseAccess(ctx.user, memo.warehouseId);
        return warehouseDb.reconcileMemo(input.memoId, ctx.user.id);
      }),
  }),
  statistics: router({
    dashboard: warehouseKeeperProcedure
      .input(
        z
          .object({
            fromDate: z.date().optional(),
            toDate: z.date().optional(),
          })
          .optional()
      )
      .query(async ({ ctx, input }) =>
        warehouseDb.getWarehouseStatistics({
          ...(input ?? {}),
          allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
        })
      ),
    previewDashboard: publicProcedure
      .input(
        z
          .object({
            fromDate: z.date().optional(),
            toDate: z.date().optional(),
          })
          .optional()
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.getWarehouseStatistics(input ?? {});
      }),
    deliveredQuantity: warehouseKeeperProcedure
      .input(
        z
          .object({
            partyId: z.number().int().positive().optional(),
            materialId: z.number().int().positive().optional(),
            fromDate: z.date().optional(),
            toDate: z.date().optional(),
          })
          .optional()
      )
      .query(async ({ ctx, input }) =>
        warehouseDb.getDeliveredQuantityStatistics({
          ...(input ?? {}),
          allowedWarehouseIds: await getAccessibleWarehouseIds(ctx.user),
        })
      ),
    previewDeliveredQuantity: publicProcedure
      .input(
        z
          .object({
            partyId: z.number().int().positive().optional(),
            materialId: z.number().int().positive().optional(),
            fromDate: z.date().optional(),
            toDate: z.date().optional(),
          })
          .optional()
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.getDeliveredQuantityStatistics(input ?? {});
      }),
    materialWarehouseBalance: warehouseKeeperProcedure
      .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
      .query(async ({ ctx, input }) => {
        if (input.warehouseId) await assertWarehouseAccess(ctx.user, input.warehouseId);
        const allowed = await getAccessibleWarehouseIds(ctx.user);
        return warehouseDb.getMaterialWarehouseBalance({ ...input, allowedWarehouseIds: allowed });
      }),
    previewMaterialWarehouseBalance: publicProcedure
      .input(z.object({ materialId: z.number().int().positive().optional(), warehouseId: z.number().int().positive().optional() }))
      .query(async ({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.getMaterialWarehouseBalance(input);
      }),
    materialWarehouseCostEstimate: warehouseKeeperProcedure
      .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        await assertWarehouseAccess(ctx.user, input.warehouseId);
        return warehouseDb.getMaterialWarehouseCostEstimate(input);
      }),
    previewMaterialWarehouseCostEstimate: publicProcedure
      .input(z.object({ materialId: z.number().int().positive(), warehouseId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.getMaterialWarehouseCostEstimate(input);
      }),
  }),
  reports: router({
    journalLines: protectedProcedure
      .input(
        z.object({
          type: z.enum(["inbound", "outbound"]),
          fromDate: z.date().optional(),
          toDate: z.date().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const rows = await warehouseDb.listJournalLines(input);
        const allowed = await getAccessibleWarehouseIds(ctx.user);
        return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
      }),
    previewJournalLines: publicProcedure
      .input(
        z.object({
          type: z.enum(["inbound", "outbound"]),
          fromDate: z.date().optional(),
          toDate: z.date().optional(),
        })
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listJournalLines(input);
      }),
  }),
  inventory: router({
    countMaterials: warehouseKeeperProcedure
      .input(z.object({ search: z.string().trim().max(160).optional() }))
      .query(async ({ ctx, input }) => {
        const warehouseId = ctx.user.warehouseId;
        if (!warehouseId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "لا يوجد مستودع محدد في جلسة المستخدم الحالية." });
        }
        await assertWarehouseAccess(ctx.user, warehouseId);
        return inventoryCountDb.listInventoryCountMaterials(warehouseId, input.search);
      }),
    counts: warehouseKeeperProcedure.query(async ({ ctx }) =>
      ctx.user.warehouseId
        ? inventoryCountDb.listInventoryCounts([ctx.user.warehouseId])
        : inventoryCountDb.listInventoryCounts([])
    ),
    createCount: warehouseKeeperProcedure
      .input(z.object({
        countDate: z.coerce.date(),
        items: z.array(z.object({
          materialId: z.number().int().positive(),
          actualQuantity: z.string().regex(/^\d+(\.\d{1,3})?$/),
          notes: z.string().trim().max(2000).optional(),
        })).min(1),
      }))
      .mutation(async ({ ctx, input }) => {
        const warehouseId = ctx.user.warehouseId;
        if (!warehouseId) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "لا يوجد مستودع محدد في جلسة المستخدم الحالية." });
        }
        await assertWarehouseAccess(ctx.user, warehouseId);
        return inventoryCountDb.createInventoryCount({ ...input, warehouseId, createdBy: ctx.user.id });
      }),
    submitCount: warehouseKeeperProcedure
      .input(z.object({ countId: z.number().int().positive() }))
      .mutation(({ ctx, input }) => inventoryCountDb.submitInventoryCount(input.countId, ctx.user.id)),
    approveCount: reviewerProcedure
      .input(z.object({ countId: z.number().int().positive() }))
      .mutation(({ ctx, input }) => inventoryCountDb.approveInventoryCount(input.countId, ctx.user.id)),
    listBalances: protectedProcedure
      .input(
        z
          .object({
            fromDate: z.date().optional(),
            toDate: z.date().optional(),
            search: z.string().trim().max(160).optional(),
            limit: z.number().int().min(1).max(100).optional(),
            offset: z.number().int().min(0).optional(),
          })
          .optional()
      )
      .query(async ({ ctx, input }) => {
        const rows = await warehouseDb.listInventoryBalancePage(input);
        const allowed = await getAccessibleWarehouseIds(ctx.user);
        return allowed === null ? rows : { ...rows, rows: rows.rows.filter(row => allowed.includes(row.warehouseId)) };
      }),
    previewBalances: publicProcedure
      .input(
        z
          .object({
            fromDate: z.date().optional(),
            toDate: z.date().optional(),
            search: z.string().trim().max(160).optional(),
            limit: z.number().int().min(1).max(100).optional(),
            offset: z.number().int().min(0).optional(),
          })
          .optional()
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listInventoryBalancePage(input);
      }),
    reportBalances: protectedProcedure
      .input(
        z
          .object({
            fromDate: z.date().optional(),
            toDate: z.date().optional(),
            search: z.string().trim().max(160).optional(),
            onlyMoved: z.boolean().optional(),
          })
          .optional()
      )
      .query(async ({ ctx, input }) => {
        const rows = await warehouseDb.listInventoryBalances(input);
        const allowed = await getAccessibleWarehouseIds(ctx.user);
        return allowed === null ? rows : rows.filter(row => allowed.includes(row.warehouseId));
      }),
    previewReportBalances: publicProcedure
      .input(
        z
          .object({
            fromDate: z.date().optional(),
            toDate: z.date().optional(),
            search: z.string().trim().max(160).optional(),
            onlyMoved: z.boolean().optional(),
          })
          .optional()
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listInventoryBalances(input);
      }),
    materialCard: protectedProcedure
      .input(
        z.object({
          materialId: z.number().int().positive(),
          materialIds: z.array(z.number().int().positive()).max(1000).optional(),
          warehouseId: z.number().int().positive().optional(),
          partyId: z.number().int().positive().nullable().optional(),
        })
      )
      .query(async ({ ctx, input }) => {
        const allowedWarehouseIds = await getAccessibleWarehouseIds(ctx.user);
        if (input.warehouseId !== undefined) {
          await assertWarehouseAccess(ctx.user, input.warehouseId);
          return warehouseDb.getMaterialCard({ ...input, warehouseIds: [input.warehouseId] });
        }
        if (allowedWarehouseIds && allowedWarehouseIds.length === 0)
          throw new TRPCError({ code: "FORBIDDEN", message: "لا يوجد مستودع مسند إليك لعرض بطاقة المادة." });
        return warehouseDb.getMaterialCard({ ...input, warehouseIds: allowedWarehouseIds ?? undefined });
      }),
    previewMaterialCard: publicProcedure
      .input(
        z.object({
          materialId: z.number().int().positive(),
          materialIds: z.array(z.number().int().positive()).max(1000).optional(),
          warehouseId: z.number().int().positive().optional(),
          partyId: z.number().int().positive().nullable().optional(),
        })
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.getMaterialCard(input);
      }),
  }),
  imports: router({
    validate: administratorProcedure
      .input(
        z.object({
          category: z.enum(importCategories),
          base64: z.string().min(1).max(40_000_000),
        })
      )
      .mutation(({ input }) => validateWorkbook(input.category, input.base64)),
    validateMemos: administratorProcedure
      .input(
        z.object({
          headerBase64: z.string().min(1).max(40_000_000),
          itemBase64: z.string().min(1).max(40_000_000),
        })
      )
      .mutation(({ input }) =>
        validateMemoWorkbooks(input.headerBase64, input.itemBase64)
      ),
    commit: administratorProcedure
      .input(
        z.object({
          category: z.enum(importCategories),
          base64: z.string().min(1).max(40_000_000),
          filename: z.string().trim().min(1).max(255),
        })
      )
      .mutation(({ ctx, input }) =>
        commitCumulativeImport({ ...input, createdBy: ctx.user.id })
      ),
    previewSql: administratorProcedure
      .input(z.object({ base64: z.string().min(1).max(40_000_000) }))
      .mutation(({ input }) => previewSqlImport(input.base64)),
    commitSql: administratorProcedure
      .input(
        z.object({
          base64: z.string().min(1).max(40_000_000),
          filename: z.string().trim().min(1).max(255),
        })
      )
      .mutation(({ ctx, input }) =>
        commitSqlImport({ ...input, createdBy: ctx.user.id })
      ),
    commitMemos: administratorProcedure
      .input(
        z.object({
          headerBase64: z.string().min(1).max(40_000_000),
          itemBase64: z.string().min(1).max(40_000_000),
          headerFilename: z.string().trim().min(1).max(255),
          itemFilename: z.string().trim().min(1).max(255),
          source: z.enum(["SRC", "CST"]),
        })
      )
      .mutation(({ ctx, input }) =>
        commitLinkedMemoImport({ ...input, createdBy: ctx.user.id })
      ),
  }),
  materials: router({
    page: protectedProcedure
      .input(z.object({
        search: z.string().max(160).optional(),
        page: z.number().int().min(1).optional(),
        pageSize: z.number().int().min(1).max(100).optional(),
      }).optional())
      .query(({ input }) =>
        warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20)
      ),
    previewPage: publicProcedure
      .input(z.object({
        search: z.string().max(160).optional(),
        page: z.number().int().min(1).optional(),
        pageSize: z.number().int().min(1).max(100).optional(),
      }).optional())
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listMaterialsPage(input?.search, input?.page ?? 1, input?.pageSize ?? 20);
      }),
    list: protectedProcedure
      .input(
        z
          .object({
            search: z.string().max(160).optional(),
            limit: z.number().int().min(1).max(5000).optional(),
            warehouseId: z.number().int().positive().optional(),
          })
          .optional()
      )
      .query(async ({ ctx, input }) => {
        if (input?.warehouseId)
          await assertWarehouseAccess(ctx.user, input.warehouseId);
        return warehouseDb.listMaterials(
          input?.search,
          input?.limit ?? 5000,
          input?.warehouseId,
          await getAccessibleWarehouseIds(ctx.user)
        );
      }),
    previewList: publicProcedure
      .input(
        z
          .object({
            search: z.string().max(160).optional(),
            limit: z.number().int().min(1).max(5000).optional(),
            warehouseId: z.number().int().positive().optional(),
          })
          .optional()
      )
      .query(({ ctx, input }) => {
        assertPreviewAllowed(ctx);
        return warehouseDb.listMaterials(
          input?.search,
          input?.limit ?? 5000,
          input?.warehouseId
        );
      }),
    create: administratorProcedure
      .input(
        z.object({
          code: z.string().trim().min(1).max(64),
          name: z.string().trim().min(1).max(500),
          description: z.string().trim().max(5000).optional(),
          unit: z.string().trim().min(1).max(64),
          barcode: z.string().trim().max(128).optional(),
          minimumStock: z.number().min(0).max(999999999),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.createMaterial(input, ctx.user.id)
      ),
    update: administratorProcedure
      .input(
        z.object({
          id: z.number().int().positive(),
          code: z.string().trim().min(1).max(64),
          name: z.string().trim().min(1).max(500),
          description: z.string().trim().max(5000).optional(),
          unit: z.string().trim().min(1).max(64),
          barcode: z.string().trim().max(128).optional(),
          minimumStock: z.number().min(0).max(999999999),
        })
      )
      .mutation(({ ctx, input }) =>
        warehouseDb.updateMaterial(input.id, input, ctx.user.id)
      ),
    deactivate: administratorProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ ctx, input }) =>
        warehouseDb.deactivateMaterial(input.id, ctx.user.id)
      ),
    delete: administratorProcedure
      .input(z.object({ id: z.number().int().positive() }))
      .mutation(({ ctx, input }) =>
        warehouseDb.deleteMaterial(input.id, ctx.user.id)
      ),
  }),
});

export type AppRouter = typeof appRouter;

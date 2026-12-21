import type { Express, Request, Response } from "express";
import { sdk } from "./_core/sdk";
import { backupFilename, generateBackupSql, recordBackupAudit } from "./backup";
import { getDb } from "./db";

/**
 * تنزيل نسخة احتياطية SQL — للمدير فقط.
 * يُبث الملف على دفعات حتى لا تُحمَّل قاعدة البيانات كاملة في الذاكرة.
 * ملف النسخة حساس (قد يحتوي بيانات المستخدمين) فلا يُشارك علنًا.
 */
export function registerBackupRoute(app: Express) {
  app.get("/api/backup/download", async (req: Request, res: Response) => {
    let user;
    try {
      user = await sdk.authenticateRequest(req);
    } catch {
      res.status(401).json({ error: "يجب تسجيل الدخول أولًا." });
      return;
    }
    if (String(user.role).trim().toLowerCase() !== "admin") {
      res.status(403).json({ error: "النسخ الاحتياطي متاح للمدير فقط." });
      return;
    }
    const db = await getDb();
    if (!db) {
      res.status(503).json({ error: "قاعدة البيانات غير متاحة حاليًا." });
      return;
    }
    const filename = backupFilename();
    res.setHeader("Content-Type", "application/sql; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );
    res.setHeader("Cache-Control", "no-store");
    try {
      await generateBackupSql(db, async chunk => {
        if (!res.write(chunk)) {
          await new Promise<void>(resolve => res.once("drain", resolve));
        }
      });
      await recordBackupAudit(db, user.id, filename);
      res.end();
    } catch (error) {
      console.error("[Backup] failed:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "تعذر إنشاء النسخة الاحتياطية." });
      } else {
        res.destroy(error instanceof Error ? error : undefined);
      }
    }
  });
}

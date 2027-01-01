import {pool} from "./pool.js";
import {readdir, readFile} from "fs/promises";
import path from "path";

const migrationsDir = path.join(import.meta.dirname, "../../migrations");

async function runMigrations() {
    await pool.query("CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(255) PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW())");

    const migrationFiles = (await readdir(migrationsDir)).filter(file => file.endsWith(".sql")).sort();

    const appliedMigrations = new Set((await pool.query("SELECT name FROM schema_migrations")).rows.map(row => row.name));

    for (const file of migrationFiles) {
        if (!appliedMigrations.has(file)) {
            const client = await pool.connect();
            try {
                await client.query("BEGIN");
                const sql = await readFile(path.join(migrationsDir, file), "utf-8");
                await client.query(sql);
                await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [file]);
                await client.query("COMMIT");
                console.log(`Migration ${file} applied successfully.`);
            } catch (error) {
                await client.query("ROLLBACK");
                throw error;
            } finally {
                client.release();
            }
        }
    }
}

runMigrations().catch(error => {
    console.error("Error running migrations:", error);
    process.exitCode = 1;
}).finally(() => pool.end());
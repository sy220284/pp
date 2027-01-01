import { DatabaseSync } from "node:sqlite";
import { randomUUID } from "node:crypto";
import { join, basename } from "node:path";
import { mkdirSync, copyFileSync, statSync, unlinkSync } from "node:fs";
export class Projects {
  constructor(root) {
    this.root = root;
    mkdirSync(root, { recursive: true });
    this.db = new DatabaseSync(join(root, "findmind.sqlite"));
    this.db.exec(
      "PRAGMA journal_mode=WAL;CREATE TABLE IF NOT EXISTS projects (id TEXT PRIMARY KEY,name TEXT NOT NULL,state TEXT,updated INTEGER); CREATE TABLE IF NOT EXISTS assets(id TEXT PRIMARY KEY,project TEXT,name TEXT); CREATE TABLE IF NOT EXISTS prefs(key TEXT PRIMARY KEY,value TEXT);",
    );
    this.id = this.db
      .prepare("SELECT value FROM prefs WHERE key='current'")
      .get()?.value;
    if (!this.id) this.create("我的第一个项目");
  }
  summary() {
    return {
      id: this.id,
      list: this.db
        .prepare("SELECT id,name FROM projects ORDER BY updated DESC")
        .all(),
      assets: this.db
        .prepare("SELECT id,name FROM assets WHERE project=?")
        .all(this.id),
    };
  }
  select(id) {
    if (!this.db.prepare("SELECT 1 FROM projects WHERE id=?").get(id))
      throw Error("项目不存在");
    this.db.prepare("INSERT OR REPLACE INTO prefs VALUES('current',?)").run(id);
    this.id = id;
  }
  create(name) {
    if (typeof name !== "string" || !name.trim() || name.length > 60)
      throw Error("请输入 1–60 字的项目名");
    const id = randomUUID();
    this.db
      .prepare("INSERT INTO projects VALUES (?,?,NULL,?)")
      .run(id, name.trim(), Date.now());
    this.select(id);
  }
  load() {
    return this.db.prepare("SELECT state FROM projects WHERE id=?").get(this.id)
      .state;
  }
  save(state) {
    if (
      typeof state !== "string" ||
      state.length > 16000000 ||
      JSON.parse(state)?.schema !== 1
    )
      throw Error("记录无效或过大");
    this.db
      .prepare("UPDATE projects SET state=?,updated=? WHERE id=?")
      .run(state, Date.now(), this.id);
  }
  attach(file) {
    if (
      !/\.(png|jpe?g|webp|mp4|webm)$/i.test(file) ||
      statSync(file).size > 32 * 1024 * 1024
    )
      throw Error("仅支持不超过 32 MB 的图片或视频");
    const id = randomUUID(),
      dir = join(this.root, this.id);
    mkdirSync(dir, { recursive: true });
    const dest = join(dir, id);
    copyFileSync(file, dest);
    try {
      this.db
        .prepare("INSERT INTO assets VALUES (?,?,?)")
        .run(id, this.id, basename(file));
    } catch (err) {
      unlinkSync(dest);
      throw err;
    }
  }
  asset(id) {
    let row = this.db
      .prepare("SELECT name FROM assets WHERE project=? AND id=?")
      .get(this.id, id);
    if (!row) throw Error("素材不存在");
    return { file: join(this.root, this.id, id), name: row.name };
  }
  close() {
    this.db.close();
  }
}

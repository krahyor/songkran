---
name: init-project-101
description: ใช้สร้างโปรเจกต์ Frontend ใหม่ด้วย Next.js App Router, TypeScript, Tailwind CSS และ pnpm ตั้งชื่อเริ่มต้นเป็น project เลือกภาษาเดียวหรือหลายภาษา สร้าง routes กลาง และกำหนดให้ค้นหาจาก query string ใน URL เท่านั้น
---

# INIT PROJECT 101

สร้าง Frontend ใหม่ชื่อ **`project`** เปิดหน้าแรกที่ **`/`** ใช้ภาษาไทยเป็นค่าเริ่มต้น เปลี่ยนชื่อและภาษาได้ตอนสร้างโปรเจกต์ ระบบจะเพิ่ม `[locale]` เฉพาะเมื่อระบุมากกว่าหนึ่งภาษา

[[#เริ่มสร้างโปรเจกต์|เริ่มต้น]] · [[#แพ็กเกจ|แพ็กเกจ]] · [[#โครงสร้างโปรเจกต์|โฟลเดอร์]] · [[#เส้นทาง API และหน้าเว็บ|Routes]] · [[#ค้นหาผ่าน URL เท่านั้น|การค้นหา]] · [[#ตัวเลือกภาษา|ภาษา]] · [[#ตรวจงานก่อนส่ง|ตรวจงาน]]

## เริ่มสร้างโปรเจกต์

| ตัวอย่างคำสั่งที่ให้ AI | โฟลเดอร์และชื่อใน `package.json` | หน้าแรก |
|---|---|---|
| สร้างโปรเจกต์ใหม่ด้วย INIT PROJECT 101 | `project` | `/` ภาษาไทย |
| สร้างโปรเจกต์ชื่อ store ใช้ภาษาอังกฤษ | `store` | `/` ภาษาอังกฤษ |
| สร้างโปรเจกต์ชื่อ shop รองรับไทยและอังกฤษ | `shop` | `/th` และ `/en` |

1. ใช้ Node.js 24 และ pnpm 12 เปิดโฟลเดอร์แม่ที่ต้องการให้สร้างโปรเจกต์ อ่านกฎของพื้นที่ทำงานก่อนเขียนไฟล์
2. กำหนด `SKILL_DIR` เป็นตำแหน่งโฟลเดอร์ `init-project-101` ที่มี `SKILL.md`, `scripts/` และ `assets/` หากใช้จาก Obsidian โฟลเดอร์นี้อยู่ข้างโน้ต `INIT PROJECT 101.md`
3. เลือกคำสั่งสร้าง **เพียงหนึ่งแบบ** ตามที่ผู้ใช้ขอ หากไม่ระบุชื่อหรือภาษาให้ใช้ค่าเริ่มต้น สคริปต์สร้างโฟลเดอร์ใหม่และหยุดเมื่อชื่อซ้ำ

```bash
# ใช้ค่าเริ่มต้น
node "$SKILL_DIR/scripts/init-project.mjs"

# หรือกำหนดชื่อและใช้ภาษาเดียว
node "$SKILL_DIR/scripts/init-project.mjs" store --locales en

# หรือเปิดหลายภาษา ภาษาตัวแรกเป็นค่าเริ่มต้น
node "$SKILL_DIR/scripts/init-project.mjs" shop --locales th,en
```

4. เข้าโฟลเดอร์ที่สร้าง เช่น `cd project` แล้วรัน `pnpm install` เพื่อสร้าง `pnpm-lock.yaml` เก็บ lockfile คู่กับ `package.json` การติดตั้งครั้งถัดไปที่ต้องใช้เวอร์ชันเดิมให้รัน `pnpm install --frozen-lockfile`
5. ก่อนเขียนโค้ด Next.js เพิ่ม ให้อ่านหัวข้อที่เกี่ยวข้องใน `node_modules/next/dist/docs/` ของโปรเจกต์นั้น ปรับหน้าแรกและข้อความตามงานที่ได้รับ จากนั้นรัน [[#ตรวจงานก่อนส่ง|ขั้นตอนตรวจงาน]]

## ไฟล์ .gitignore

สคริปต์คัดลอก แม่แบบ `assets/base/.gitignore` ของสกิล ไปไว้ข้าง `package.json` ของทุกแอป ทั้งแบบภาษาเดียวและหลายภาษา กฎนี้ให้ Git ข้าม dependencies, ผลทดสอบ, ไฟล์ build, debug logs, ไฟล์ `.pem` และ `.env*` โดยยังเก็บ `.env.example` และโฟลเดอร์ Yarn ที่ระบุไว้ในแม่แบบได้

ถ้าแอปอยู่ในโฟลเดอร์ย่อยของ repo และมีการติดตั้ง dependencies ที่ราก repo ด้วย ให้ใช้กฎเดียวกันใน `.gitignore` ที่ราก repo โดยรักษากฎเดิมของ repo ไว้ เพราะ `/node_modules` อ้างอิงจากโฟลเดอร์ที่มี `.gitignore` แต่ละไฟล์

## แพ็กเกจ

รายการนี้ตรงกับ `assets/base/package.json` ของแม่แบบ ใช้ `pnpm add` สำหรับไลบรารีในแอป และ `pnpm add -D` สำหรับเครื่องมือพัฒนา

### ชุดเริ่มต้นสำหรับแอป

| งาน | `dependencies` |
|---|---|
| App Router และ React | `next@16.4.5`, `react@19.3.1`, `react-dom@19.3.1` |
| จัดการ class และรูปแบบคอมโพเนนต์ | `clsx@2.1.1`, `tailwind-merge@3.7.0`, `class-variance-authority@0.7.1` |
| UI ไอคอนและการแจ้งเตือน | `radix-ui@1.8.1`, `lucide-react@1.70.0`, `sonner@2.0.8` |
| ข้อมูลจาก API | `@tanstack/react-query@5.107.1` |
| พารามิเตอร์ใน URL และสถานะ UI ส่วนกลาง | `nuqs@2.10.3`, `zustand@5.1.0` |
| ฟอร์มและการตรวจข้อมูล | `react-hook-form@7.92.0`, `@hookform/resolvers@7.0.6`, `zod@4.6.7` |

### เครื่องมือพัฒนา

| งาน | `devDependencies` |
|---|---|
| TypeScript แบบ strict | `typescript@7.0.2`, `@types/node@26.6.6`, `@types/react@19.3.0`, `@types/react-dom@19.3.0` |
| Tailwind CSS และ PostCSS | `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `postcss@8.5.32` |
| ตรวจโค้ดและจัดรูปแบบ | `oxlint@1.92.0`, `prettier@3.10.1`, `prettier-plugin-tailwindcss@0.8.1`, `knip@6.45.1` |
| รันเทสต์และวัด coverage | `vitest@5.1.0`, `@vitest/coverage-v8@5.1.0`, `vite@8.3.7`, `@vitejs/plugin-react@6.3.0` |
| ทดสอบคอมโพเนนต์ | `jsdom@31.0.0`, `@testing-library/react@16.3.3`, `@testing-library/jest-dom@7.0.1`, `@testing-library/user-event@14.6.12` |

### แพ็กเกจตามตัวเลือก

สคริปต์เพิ่ม `next-intl@4.14.9` ให้อัตโนมัติเมื่อเลือกหลายภาษาเท่านั้น กลุ่มอื่นให้เพิ่มเมื่อมีงานที่ใช้จริง

| งาน | แพ็กเกจที่เลือกเพิ่มได้ |
|---|---|
| ตารางข้อมูลและเมนูค้นหา | `@tanstack/react-table`, `cmdk` |
| ปฏิทินและวันที่ | `react-day-picker`, `date-fns` |
| แสดง PDF | `react-pdf`, `pdfjs-dist` |
| ตรวจ cache ของ Query | `@tanstack/react-query-devtools` |
| ติดตามข้อผิดพลาดและประสิทธิภาพ | `@sentry/nextjs`, `@sentry/profiling-node` |
| ตรวจไฟล์และข้อความก่อนบันทึกการเปลี่ยนแปลง | ติดตั้งแบบ `-D` ด้วย `husky`, `lint-staged`, `@commitlint/cli`, `@commitlint/config-conventional` |

## โครงสร้างโปรเจกต์

โครงเริ่มต้นแบบภาษาเดียว ใช้ `@/` แทน `src/`

```text
project/
├── .gitignore
├── package.json
├── tsconfig.json
├── postcss.config.mjs
├── vitest.config.mts
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   └── globals.css
    ├── routes/
    │   ├── api-routes.ts          API_ROUTES
    │   ├── route.ts               ROUTE
    │   └── index.ts               ส่งออกทั้งสองชุดผ่าน @/routes
    ├── features/home/
    │   ├── components/
    │   │   ├── home.tsx
    │   │   └── home.test.tsx
    │   └── index.ts
    └── lib/query/
        ├── search.ts
        └── search.test.ts
```

### กฎการจัดโฟลเดอร์

สร้างโฟลเดอร์เพิ่มเมื่อมีไฟล์ที่ต้องใช้ เลือกที่วางตามหน้าที่ของไฟล์

| ตำแหน่ง | สิ่งที่เก็บ |
|---|---|
| `src/app/` | ไฟล์ route และ layout ให้ `page.tsx` อ่าน `params` และ `searchParams` แล้วเรียกฟีเจอร์ |
| `src/routes/` | path ของ Backend และหน้าเว็บ แยกตาม [[#เส้นทาง API และหน้าเว็บ]] |
| `src/features/<name>/` | งานเฉพาะฟีเจอร์ แยกการเรียก API ใน `api.ts`, ชนิดข้อมูลใน `schemas.ts`, query key และ options ใน `queries.ts`, UI ใน `components/` และ hook ใน `hooks/` |
| `src/components/<area>/` | UI ที่ใช้ข้ามฟีเจอร์ เช่น `ui/`, `form/`, `table/` และ `base/` ส่วนประกอบที่ใช้เฉพาะเรื่องให้เก็บกับฟีเจอร์ |
| `src/lib/<area>/` | โค้ดกลางที่ไม่มี UI เช่น HTTP client ใน `api/`, การอ่าน URL ใน `query/` และการจัดรูปแบบใน `format/` |
| `src/stores/` | สถานะ UI ที่ใช้ร่วมกัน เช่น เปิดหรือปิดแถบเมนู ห้ามเก็บคำค้นหรือสำเนาข้อมูลจาก API |
| `src/test/` | ตัวช่วยทดสอบที่ใช้ร่วมกัน ส่วนไฟล์ `*.test.ts` และ `*.test.tsx` วางข้างไฟล์ที่ทดสอบ |

- ใช้ kebab-case สำหรับชื่อไฟล์และฟีเจอร์ เช่น `order-list.tsx` ตั้งชื่อคอมโพเนนต์แบบ PascalCase และ hook แบบ `useXxx`
- ภายในฟีเจอร์เดียวกันใช้ relative import ข้ามฟีเจอร์ให้ใช้ `@/features/<name>` ผ่าน `index.ts` เท่านั้น
- เก็บ type, hook และค่าคงที่กับส่วนที่ใช้งาน เลี่ยงการสร้าง `src/types/`, `src/hooks/`, `src/data/` หรือ `src/utils/` เพื่อรวมไฟล์ต่างเรื่อง
- ใช้ Server Component สำหรับหน้าที่อ่านข้อมูลบน server ใช้ Client Component เฉพาะส่วนที่ต้องโต้ตอบหรือใช้ browser API

## เส้นทาง API และหน้าเว็บ

ให้ทุกฟีเจอร์ใช้ `import { API_ROUTES, ROUTE } from '@/routes'` โดยเลือก import เฉพาะค่าที่ต้องใช้

| ไฟล์ | หน้าที่ |
|---|---|
| `src/routes/api-routes.ts` | `API_ROUTES` เก็บ endpoint สัมพัทธ์กับ API base ตามสัญญา Backend คงเครื่องหมาย `/` ท้าย path ตามสัญญา เริ่มเป็นออบเจ็กต์ว่างจนกว่าจะมี endpoint จริง |
| `src/routes/route.ts` | `ROUTE` เก็บ path เว็บไซต์ เริ่มด้วย `ROUTE.HOME` เท่ากับ `/` ใช้กับ Link, router และ redirect |
| `src/routes/index.ts` | ส่งออกทั้งสองชุดเป็นทางเข้ากลาง ห้าม import ไฟล์ย่อยจากภายนอก |

ให้ HTTP client เติม origin และ API base เพียงครั้งเดียว ให้ `api.ts` ของฟีเจอร์เลือก method, query และ body อย่าใส่ token, host, query string หรือรหัสภาษาในค่าคงที่ของ route

**ตัวอย่างเมื่อมีสัญญา API และหน้าสินค้าแล้ว** เพิ่ม path ในไฟล์ที่ตรงกับหน้าที่ ใช้ฟังก์ชันสำหรับส่วนที่เปลี่ยนตาม ID หรือ slug และเข้ารหัสทีละส่วน

```ts
// src/routes/api-routes.ts
export const API_ROUTES = {
  PRODUCTS: {
    LIST: 'products/',
    DETAIL: (id: string) => `products/${encodeURIComponent(id)}/`,
  },
} as const;

// src/routes/route.ts
export const ROUTE = {
  HOME: '/',
  PRODUCTS: {
    LIST: '/products',
    DETAIL: (slug: string) => `/products/${encodeURIComponent(slug)}`,
  },
} as const;
```

## ค้นหาผ่าน URL เท่านั้น

**ใช้ query string ของ URL ปัจจุบันเป็นแหล่งเดียวของคำค้น** ค่าเริ่มต้นใช้ `q` เช่น `/products?q=กาแฟ&sort=price` เมื่อไม่มี `q` ให้ถือว่าคำค้นว่าง

1. ฝั่ง server อ่าน `readSearchQuery(await searchParams)` ในหน้า ฝั่ง client อ่าน `readSearchQuery(useSearchParams())` ใช้ตัวช่วยจาก `@/lib/query/search`
2. เมื่อส่งแบบค้นหา ให้ใช้ `searchHref(pathname, searchParams, input)` สร้าง URL ใหม่ แล้วนำทางด้วย router หรือใช้ฟอร์ม GET คงตัวกรองและการเรียงเดิม เมื่อเปลี่ยนคำค้นให้เอา `page` ออก เมื่อล้างให้เอา `q` ออกด้วย
3. หลัง URL เปลี่ยน อ่านคำค้นจาก URL อีกครั้งเพื่อกรองข้อมูล สร้าง query key และส่งเป็น query parameter ของ API ใช้ชื่อพารามิเตอร์ตามสัญญา Backend ถ้าชื่อต่างกันให้แปลงที่ `api.ts`
4. ห้ามใช้ค่าจากช่องกรอกโดยตรงเพื่อยิง API ห้ามเก็บคำค้นซ้ำใน `useState`, Zustand, Context, cookie, `localStorage` หรือ `sessionStorage` ห้ามส่งคำค้นเป็น path segment หรือ request body
5. เปิดลิงก์ที่มีคำค้นโดยตรง รีเฟรช กดย้อนกลับและไปข้างหน้า ช่องค้นหาและรายการต้องตรงกับ URL ทุกครั้ง

## ตัวเลือกภาษา

- **ภาษาเดียว** ใช้ `src/app/layout.tsx` และ `src/app/page.tsx` ตั้ง `html lang` ตามภาษาที่เลือก เก็บข้อความที่ใช้ซ้ำใน `copy.ts` ของฟีเจอร์ ใช้ `next/link` และ `next/navigation` โดยตรง ไม่สร้าง `[locale]`, `messages/`, `src/i18n/` หรือ proxy สำหรับภาษา
- **หลายภาษา** สร้าง `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`, `src/i18n/{routing,request,navigation}.ts`, `messages/<locale>.json`, `src/proxy.ts` และ `next.config.ts` ให้ `@/i18n/navigation` เติมรหัสภาษาเฉพาะหน้าเว็บ คง API และไฟล์ static ไว้นอก `[locale]`
- **เมื่อลดเหลือภาษาเดียวในงานเดิม** ย้ายหน้าและข้อความออกจากชั้นภาษา ถอด plugin, provider, ตัวสลับภาษาและ `next-intl` รักษาหน้าที่อื่นของ proxy และ layout เช่นการตรวจ session ทดสอบลิงก์เดิมและ query string หลัง redirect

## ตรวจงานก่อนส่ง

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm format:check
pnpm build
```

- [ ] ชื่อโฟลเดอร์ `package.json` ชื่อแท็บ และหัวข้อหน้าแรกตรงกับชื่อที่เลือก
- [ ] ใช้ `pnpm dev` ตรวจหน้าแรก ภาษาเดียวเปิด `/` ได้โดยตรง หลายภาษาเปิดลิงก์ของแต่ละภาษาได้
- [ ] เส้นทาง API และเว็บไซต์แยกกัน ใช้ `@/routes` และไม่มีรหัสภาษาติดไปยัง Backend
- [ ] หน้าใดมีการค้นหา ให้ทดสอบคำค้นภาษาไทย อักขระพิเศษ การเปลี่ยนและล้างคำค้น รวมถึงการเปิด URL ซ้ำ
- [ ] แจ้งตำแหน่งโปรเจกต์ คำสั่งเปิดระบบ และผลตรวจที่รันจริง ระบุสิ่งที่ยังทดสอบไม่ได้

#!/usr/bin/env node
/*
 * Simulasi end-to-end:
 *   1. Siapkan database uji terpisah (prisma/sim-test.db).
 *   2. Seed role admin/operator + akun admin.
 *   3. Jalankan quiz-management-tempe di port uji.
 *   4. Admin mendaftarkan 3 operator TANPA email (skenario yang tadinya gagal).
 *   5. Tiap operator login lalu mengubah stok mesin.
 *   6. Verifikasi MachineStock + StockLog (stok & pencatatan per operator).
 *
 * Jalankan:
 *   npx prisma db push --skip-generate   (dengan DATABASE_URL ke sim-test.db)
 *   node scripts/simulate-operators-stock.js
 *
 * Opsi: SIM_KEEP=1 node scripts/simulate-operators-stock.js  -> DB uji tidak dihapus
 */
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DB_PATH = path.join(ROOT, 'prisma', 'sim-test.db');
const DB_URL = 'file:' + DB_PATH.replace(/\\/g, '/');
const PORT = Number(process.env.SIM_PORT || 3999);
const BASE = `http://127.0.0.1:${PORT}`;

// Prisma membaca DATABASE_URL dari environment; arahkan ke DB uji SEBELUM require.
process.env.DATABASE_URL = DB_URL;

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { DEFAULT_ROLES } = require(path.join(ROOT, 'src', 'config', 'permissions'));

const prisma = new PrismaClient();
let server = null;

const OPERATORS = [
    { name: 'Operator Satu', username: 'operator1', machineId: 'gacha-001', stock: 25 },
    { name: 'Operator Dua', username: 'operator2', machineId: 'gacha-002', stock: 40 },
    { name: 'Operator Tiga', username: 'operator3', machineId: 'gacha-003', stock: 55 }
];

function line() { console.log('-'.repeat(72)); }

async function resetAndSeed() {
    // Urutan hapus mengikuti relasi.
    await prisma.stockLog.deleteMany();
    await prisma.machineStock.deleteMany();
    await prisma.user.deleteMany();
    await prisma.rolePermission.deleteMany();
    await prisma.role.deleteMany();
    await prisma.auditLog.deleteMany();

    for (const [name, cfg] of Object.entries(DEFAULT_ROLES)) {
        const role = await prisma.role.create({ data: { name, description: cfg.description } });
        await prisma.rolePermission.createMany({
            data: cfg.permissions.map(permission => ({ roleId: role.id, permission }))
        });
    }

    const password = await bcrypt.hash('admin123', 10);
    await prisma.user.create({
        data: { name: 'Administrator', username: 'admin', email: 'admin@mail.com', password, role: 'admin', isActive: true }
    });
}

function startServer() {
    server = spawn(process.execPath, ['server.js'], {
        cwd: ROOT,
        env: {
            ...process.env,
            DATABASE_URL: DB_URL,
            PORT: String(PORT),
            NODE_ENV: 'test',
            // Cegah push ke server/mesin asli; cukup gagal konek dan lanjut.
            SERVER_GACHA_URL: 'http://127.0.0.1:59999',
            INTERNAL_API_KEY: 'simulation-key'
        },
        stdio: ['ignore', 'pipe', 'pipe']
    });
    server.stdout.on('data', d => process.stdout.write('[server] ' + d));
    server.stderr.on('data', d => process.stderr.write('[server:err] ' + d));
}

async function waitForServer(timeoutMs = 15000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
        try {
            const res = await fetch(BASE + '/auth/login');
            if (res.ok) return;
        } catch (_) { /* belum siap */ }
        await new Promise(r => setTimeout(r, 300));
    }
    throw new Error('Server uji tidak siap dalam batas waktu.');
}

function cookieFrom(res) {
    const list = typeof res.headers.getSetCookie === 'function'
        ? res.headers.getSetCookie()
        : [res.headers.get('set-cookie')].filter(Boolean);
    const token = list.find(c => c.startsWith('token='));
    return token ? token.split(';')[0] : null;
}

async function login(username, password) {
    const res = await fetch(BASE + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ username, password }),
        redirect: 'manual'
    });
    const cookie = cookieFrom(res);
    if (!cookie) throw new Error(`Login "${username}" gagal (status ${res.status}, lokasi ${res.headers.get('location') || '-'})`);
    return cookie;
}

async function tryLogin(username, password) {
    try {
        return await login(username, password);
    } catch (_) {
        return null;
    }
}

async function changePassword(cookie, currentPassword, newPassword, confirmPassword) {
    const res = await fetch(BASE + '/admin/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookie },
        body: new URLSearchParams({ currentPassword, newPassword, confirmPassword }),
        redirect: 'manual'
    });
    return { status: res.status, location: res.headers.get('location') || '' };
}

async function createOperator(adminCookie, op) {
    const res = await fetch(BASE + '/admin/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: adminCookie },
        body: new URLSearchParams({
            name: op.name,
            username: op.username,
            email: '',              // sengaja kosong: inilah kasus yang tadinya bentrok
            password: 'op123456',
            role: 'operator',
            isActive: 'on'
        }),
        redirect: 'manual'
    });
    return { status: res.status, location: res.headers.get('location') || '' };
}

async function setStock(cookie, machineId, stock) {
    const res = await fetch(`${BASE}/admin/machines/${machineId}/stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookie },
        body: new URLSearchParams({ stock: String(stock) }),
        redirect: 'manual'
    });
    return { status: res.status, location: res.headers.get('location') || '' };
}

async function machinesData(cookie) {
    const res = await fetch(BASE + '/admin/machines/data', { headers: { Cookie: cookie } });
    return res.json();
}

async function main() {
    if (!fs.existsSync(DB_PATH)) {
        throw new Error(`DB uji belum ada: ${DB_PATH}\nJalankan dulu:\n  $env:DATABASE_URL='${DB_URL}'; npx prisma db push --skip-generate`);
    }

    console.log('\n=== SIMULASI 3 OPERATOR + UPDATE STOK ===');
    console.log('DB uji :', DB_PATH);
    console.log('Server :', BASE, '\n');

    await resetAndSeed();
    startServer();
    await waitForServer();

    // --- 1. Admin mendaftarkan 3 operator (email kosong) ---
    const adminCookie = await login('admin', 'admin123');
    line();
    console.log('1) Admin mendaftarkan operator (email dikosongkan semua):');
    for (const op of OPERATORS) {
        const r = await createOperator(adminCookie, op);
        const ok = r.status === 302 && r.location.includes('success=created');
        op.created = ok;
        console.log(`   - ${op.username.padEnd(10)} ${ok ? 'BERHASIL' : 'GAGAL'} (status ${r.status}${ok ? '' : ', ' + r.location})`);
    }

    const dbUsers = await prisma.user.findMany({
        where: { role: 'operator' },
        select: { id: true, name: true, username: true, email: true }
    });
    console.log('\n   Data user operator di DB:');
    for (const u of dbUsers) {
        console.log(`   - id=${u.id} username=${u.username} email=${u.email === null ? 'NULL' : JSON.stringify(u.email)}`);
    }
    const nullEmails = dbUsers.filter(u => u.email === null).length;
    console.log(`   Total operator = ${dbUsers.length}, email kosong tersimpan sebagai NULL = ${nullEmails} baris`);

    // --- 2. Tiap operator login & update stok ---
    line();
    console.log('2) Tiap operator login lalu set stok mesin:');
    for (const op of OPERATORS) {
        const cookie = await login(op.username, 'op123456');
        const r = await setStock(cookie, op.machineId, op.stock);
        const ok = r.status === 302 && r.location.includes('success=') && !r.location.includes('error=');
        op.updated = ok;
        console.log(`   - ${op.username} set ${op.machineId} = ${op.stock} -> ${ok ? 'OK' : 'GAGAL'} (${decodeURIComponent(r.location)})`);
    }

    // Operator 1 update lagi (uji versi/log bertambah)
    const op1Cookie = await login('operator1', 'op123456');
    const again = await setStock(op1Cookie, 'gacha-001', 20);
    console.log(`   - operator1 set gacha-001 = 20 (update ke-2) -> ${again.status === 302 ? 'OK' : 'GAGAL'} (${decodeURIComponent(again.location)})`);

    // --- 3. Verifikasi stok ---
    line();
    console.log('3) Stok mesin setelah update:');
    const data = await machinesData(op1Cookie);
    for (const m of data.machines) {
        console.log(`   - ${m.machineId}: stock=${m.stock} version=${m.version}`);
    }

    // --- 4. Verifikasi log stok ---
    line();
    console.log('4) StockLog (siapa mengubah apa):');
    const logs = await prisma.stockLog.findMany({ orderBy: { id: 'asc' } });
    for (const l of logs) {
        console.log(`   - [${l.action}] ${l.machineId}: ${l.oldValue} -> ${l.newValue} oleh "${l.username}" (userId=${l.userId})`);
    }

    // --- 5. Nama user yang login + ubah password ---
    line();
    console.log('5) Nama user yang login & fitur ubah password:');

    const dashRes = await fetch(BASE + '/admin/dashboard', { headers: { Cookie: adminCookie } });
    const dashHtml = await dashRes.text();
    const dashboardNameOk = dashRes.status === 200 && dashHtml.includes('Administrator');
    console.log(`   - Dashboard admin menampilkan "Administrator": ${dashboardNameOk ? 'OK' : 'GAGAL'}`);

    const pwPageRes = await fetch(BASE + '/admin/password', { headers: { Cookie: op1Cookie } });
    const pwPageHtml = await pwPageRes.text();
    const passwordPageNameOk = pwPageRes.status === 200 &&
        pwPageHtml.includes(OPERATORS[0].name) && pwPageHtml.includes(OPERATORS[0].username);
    console.log(`   - Halaman Ubah Password menampilkan akun operator1: ${passwordPageNameOk ? 'OK' : 'GAGAL'}`);

    const wrong = await changePassword(op1Cookie, 'password-salah', 'newpass789', 'newpass789');
    const wrongRejected = wrong.status === 400;
    console.log(`   - Password lama salah ditolak: ${wrongRejected ? 'OK' : 'GAGAL'} (status ${wrong.status})`);

    const mismatch = await changePassword(op1Cookie, 'op123456', 'newpass789', 'beda123');
    const mismatchRejected = mismatch.status === 400;
    console.log(`   - Konfirmasi tidak cocok ditolak: ${mismatchRejected ? 'OK' : 'GAGAL'} (status ${mismatch.status})`);

    const changed = await changePassword(op1Cookie, 'op123456', 'newpass789', 'newpass789');
    const passwordChanged = changed.status === 302 && changed.location.includes('success=1');
    console.log(`   - Ganti password valid: ${passwordChanged ? 'OK' : 'GAGAL'} (${decodeURIComponent(changed.location)})`);

    const oldLogin = await tryLogin('operator1', 'op123456');
    const newLogin = await tryLogin('operator1', 'newpass789');
    const passwordLoginOk = !oldLogin && !!newLogin;
    console.log(`   - Login password lama gagal, password baru berhasil: ${passwordLoginOk ? 'OK' : 'GAGAL'}`);

    const passwordAudit = await prisma.auditLog.findFirst({ where: { action: 'PASSWORD_CHANGE' } });
    console.log(`   - Audit PASSWORD_CHANGE tercatat: ${passwordAudit ? 'OK' : 'GAGAL'}`);
    const passwordOk = dashboardNameOk && passwordPageNameOk && wrongRejected && mismatchRejected && passwordChanged && passwordLoginOk && !!passwordAudit;

    // --- 6. Ringkasan ---
    line();
    const allCreated = OPERATORS.every(o => o.created);
    const allUpdated = OPERATORS.every(o => o.updated);
    const stockOk = data.machines.find(m => m.machineId === 'gacha-001').stock === 20 &&
                    data.machines.find(m => m.machineId === 'gacha-002').stock === 40 &&
                    data.machines.find(m => m.machineId === 'gacha-003').stock === 55;
    const logUsers = new Set(logs.map(l => l.username));
    const attributionOk = OPERATORS.every(o => logUsers.has(o.username));

    console.log('HASIL:');
    console.log(`   - 3 operator terdaftar tanpa email : ${allCreated ? 'LULUS' : 'GAGAL'}`);
    console.log(`   - 3 operator bisa update stok      : ${allUpdated ? 'LULUS' : 'GAGAL'}`);
    console.log(`   - Nilai stok sesuai input          : ${stockOk ? 'LULUS' : 'GAGAL'}`);
    console.log(`   - Log mencatat username yang tepat : ${attributionOk ? 'LULUS' : 'GAGAL'}`);
    console.log(`   - Nama login tampil & ubah password : ${passwordOk ? 'LULUS' : 'GAGAL'}`);
    const pass = allCreated && allUpdated && stockOk && attributionOk && passwordOk;
    console.log(`\n${pass ? 'SEMUA SKENARIO LULUS' : 'ADA SKENARIO GAGAL'}\n`);
    return pass;
}

let exitCode = 0;
main()
    .then(pass => { exitCode = pass ? 0 : 1; })
    .catch(err => { console.error('\nERROR SIMULASI:', err.message); exitCode = 1; })
    .finally(async () => {
        try { await prisma.$disconnect(); } catch (_) {}
        if (server) {
            server.kill();
            await new Promise(r => setTimeout(r, 500));
        }
        if (process.env.SIM_KEEP !== '1') {
            try { fs.unlinkSync(DB_PATH); } catch (_) {}
        }
        process.exit(exitCode);
    });

/**
 * View dashboard gacha — HANYA render HTML.
 * Modern, clean, responsive UI untuk monitoring scan tiket & mesin gacha.
 */

function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[ch]));
}

function stateBadge(state) {
    if (state === "used") {
        return `<span class="badge badge-success"><span class="dot dot-success"></span>Selesai</span>`;
    }
    if (state === "retry_allowed") {
        return `<span class="badge badge-warning"><span class="dot dot-warning"></span>Bisa Ulang</span>`;
    }
    if (state === "released") {
        return `<span class="badge badge-neutral"><span class="dot dot-neutral"></span>Siap Scan</span>`;
    }
    return `<span class="badge badge-info"><span class="dot dot-info"></span>Diproses</span>`;
}

function dispenseBadge(disp, isWin) {
    const status = disp || (isWin ? "pending_dispense" : "-");
    if (status === "dispensed") {
        return `<span class="badge badge-success">✓ Keluar</span>`;
    }
    if (status === "pending_dispense") {
        return `<span class="badge badge-warning">⏳ Pending</span>`;
    }
    if (status === "-") {
        return `<span class="text-muted">-</span>`;
    }
    return `<span class="badge badge-neutral">${esc(status)}</span>`;
}

function renderRows(ledger) {
    if (!ledger || ledger.length === 0) {
        return `
        <tr>
            <td colspan="11" class="empty-state">
                <div class="empty-box">
                    <div class="empty-icon">📥</div>
                    <h4>Belum ada riwayat scan</h4>
                    <p>Tiket yang discan di mesin Unity akan otomatis muncul di sini secara real-time.</p>
                </div>
            </td>
        </tr>`;
    }

    return ledger.map((e, idx) => {
        const isFinishedAttempt = e.state === "used" || e.state === "retry_allowed";
        const scoreTxt = isFinishedAttempt 
            ? `<span class="score-pill">${e.score ?? 0} <span class="score-max">/ ${e.maxScore ?? 0}</span></span>` 
            : `<span class="text-muted">-</span>`;
        
        let winTxt = `<span class="text-muted">-</span>`;
        if (isFinishedAttempt) {
            if (e.isWin) {
                winTxt = `<span class="badge badge-win">🏆 MENANG${e.prizeTier ? ` <small>(${esc(e.prizeTier)})</small>` : ""}</span>`;
            } else if (e.state === "retry_allowed") {
                winTxt = `<span class="badge badge-retry">KALAH (ulang)</span>`;
            } else {
                winTxt = `<span class="badge badge-lose">KALAH</span>`;
            }
        }

        const attemptTxt = `${e.attemptCount ?? 0}/${e.maxAttempts ?? "-"}`;
        const guest = e.guestName
            ? `<div class="guest-name">${esc(e.guestName)}</div>${e.ticketType ? `<div class="guest-type">${esc(e.ticketType)}</div>` : ""}`
            : `<span class="text-muted">-</span>`;

        const modeBadge = e.scanMode === "VENDOR_API"
            ? `<span class="tag tag-api">API</span>`
            : `<span class="tag tag-offline">OFFLINE</span>`;

        const machineTag = e.usedByMachine
            ? `<span class="machine-tag">🖥️ ${esc(e.usedByMachine)}</span>`
            : `<span class="text-muted">-</span>`;

        return `
        <tr class="data-row">
            <td><code class="code-qr">${esc(e.qrCode)}</code></td>
            <td><code class="code-ticket">${esc(e.ticketId || "-")}</code></td>
            <td>${guest}</td>
            <td>${modeBadge}</td>
            <td>${stateBadge(e.state)}</td>
            <td class="text-center font-medium">${attemptTxt}</td>
            <td class="text-center">${scoreTxt}</td>
            <td>${winTxt}</td>
            <td>${dispenseBadge(e.dispenseStatus, e.isWin)}</td>
            <td class="text-date">${esc(e.usedAt || "-")}</td>
            <td>${machineTag}</td>
        </tr>`;
    }).join("");
}

/**
 * @param {object} data
 * @param {Array}  data.ledger
 * @param {number} data.totalMachines
 * @param {{maxGameAttempts:number}} data.settings
 * @param {string} data.scanMode
 * @param {string} data.winPrizeDefault
 * @param {boolean} data.saved
 * @param {string} data.error
 */
function renderDashboard({ ledger, totalMachines, settings, scanMode, winPrizeDefault, saved, error }) {
    const rows = renderRows(ledger);
    const totalScan = ledger.length;
    const totalUsed = ledger.filter((e) => e.state === "used").length;
    const totalWin = ledger.filter((e) => e.state === "used" && e.isWin).length;
    const totalPendingDispense = ledger.filter((e) => e.dispenseStatus === "pending_dispense").length;
    const totalPending = ledger.filter((e) => e.state === "pending").length;

    const banner = saved
        ? `<div class="alert alert-ok"><span class="alert-icon">✓</span> Pengaturan berhasil disimpan.</div>`
        : (error ? `<div class="alert alert-err"><span class="alert-icon">⚠️</span> ${esc(error)}</div>` : "");

    return `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Server Gacha — Riwayat Scan & Monitoring</title>
    <style>
        :root {
            --bg: #f8fafc;
            --surface: #ffffff;
            --surface-subtle: #f1f5f9;
            --border: #e2e8f0;
            --border-subtle: #edf2f7;
            --text-main: #0f172a;
            --text-muted: #64748b;
            --text-subtle: #94a3b8;
            --primary: #0284c7;
            --primary-bg: #e0f2fe;
            --success: #10b981;
            --success-bg: #d1fae5;
            --warning: #f59e0b;
            --warning-bg: #fef3c7;
            --danger: #ef4444;
            --danger-bg: #fee2e2;
            --purple: #8b5cf6;
            --purple-bg: #ede9fe;
            --radius-sm: 6px;
            --radius-md: 10px;
            --radius-lg: 14px;
            --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
            --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.07), 0 2px 4px -2px rgba(0, 0, 0, 0.05);
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background-color: var(--bg);
            color: var(--text-main);
            padding: 24px 32px 48px;
            min-height: 100vh;
            line-height: 1.5;
        }

        .container {
            max-width: 1440px;
            margin: 0 auto;
        }

        /* Top Header */
        .header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 24px;
            flex-wrap: wrap;
            gap: 16px;
            padding-bottom: 20px;
            border-bottom: 1px solid var(--border);
        }
        .header-brand {
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .header-icon {
            width: 44px;
            height: 44px;
            background: linear-gradient(135deg, #0284c7, #2563eb);
            border-radius: var(--radius-md);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            box-shadow: 0 4px 10px rgba(2, 132, 199, 0.25);
        }
        .header-title h1 {
            font-size: 20px;
            font-weight: 700;
            color: var(--text-main);
            letter-spacing: -0.02em;
        }
        .header-title p {
            font-size: 13px;
            color: var(--text-muted);
        }
        .header-badges {
            display: flex;
            align-items: center;
            gap: 10px;
            flex-wrap: wrap;
        }

        /* Status Pills */
        .pill {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 14px;
            border-radius: 9999px;
            font-size: 13px;
            font-weight: 600;
        }
        .pill-mode-api {
            background: #e0f2fe;
            color: #0369a1;
            border: 1px solid #bae6fd;
        }
        .pill-mode-local {
            background: #dcfce7;
            color: #15803d;
            border: 1px solid #bbf7d0;
        }
        .pill-online {
            background: #ffffff;
            color: var(--text-muted);
            border: 1px solid var(--border);
            font-weight: 500;
        }
        .pulse-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background-color: #10b981;
            box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
            animation: pulse 1.8s infinite;
        }
        @keyframes pulse {
            0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
            70% { transform: scale(1); box-shadow: 0 0 0 6px rgba(16, 185, 129, 0); }
            100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
        }

        .btn-refresh {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: #ffffff;
            border: 1px solid var(--border);
            color: var(--text-main);
            padding: 7px 14px;
            border-radius: var(--radius-sm);
            font-size: 13px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.15s ease;
        }
        .btn-refresh:hover {
            background: var(--surface-subtle);
            border-color: #cbd5e1;
        }

        /* Stats Grid */
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 16px;
            margin-bottom: 24px;
        }
        .stat-card {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: var(--radius-lg);
            padding: 18px 20px;
            box-shadow: var(--shadow-sm);
            position: relative;
            overflow: hidden;
            transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .stat-card:hover {
            transform: translateY(-2px);
            box-shadow: var(--shadow-md);
        }
        .stat-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin-bottom: 8px;
        }
        .stat-label {
            font-size: 13px;
            font-weight: 500;
            color: var(--text-muted);
        }
        .stat-icon {
            font-size: 18px;
            opacity: 0.85;
        }
        .stat-value {
            font-size: 32px;
            font-weight: 700;
            letter-spacing: -0.02em;
            line-height: 1;
        }

        /* Card accent lines */
        .stat-card::before {
            content: "";
            position: absolute;
            left: 0;
            top: 0;
            bottom: 0;
            width: 4px;
        }
        .card-total::before { background: #64748b; }
        .card-total .stat-value { color: #0f172a; }

        .card-finished::before { background: #10b981; }
        .card-finished .stat-value { color: #059669; }

        .card-win::before { background: #8b5cf6; }
        .card-win .stat-value { color: #7c3aed; }

        .card-pending-disp::before { background: #f59e0b; }
        .card-pending-disp .stat-value { color: #d97706; }

        .card-process::before { background: #0284c7; }
        .card-process .stat-value { color: #0284c7; }

        .card-machine::before { background: #2563eb; }
        .card-machine .stat-value { color: #2563eb; }

        /* Table Card Container */
        .table-card {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: var(--radius-lg);
            box-shadow: var(--shadow-sm);
            overflow: hidden;
        }
        .table-header {
            padding: 16px 20px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid var(--border);
            background: #ffffff;
            flex-wrap: wrap;
            gap: 12px;
        }
        .table-title {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 15px;
            font-weight: 600;
            color: var(--text-main);
        }
        .table-count {
            background: var(--surface-subtle);
            color: var(--text-muted);
            font-size: 12px;
            padding: 2px 8px;
            border-radius: 9999px;
            font-weight: 500;
        }
        .table-filter-box {
            position: relative;
        }
        .table-filter {
            padding: 7px 12px 7px 32px;
            border: 1px solid var(--border);
            border-radius: var(--radius-sm);
            font-size: 13px;
            outline: none;
            width: 240px;
            transition: all 0.15s ease;
        }
        .table-filter:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.15);
        }
        .filter-icon {
            position: absolute;
            left: 10px;
            top: 50%;
            transform: translateY(-50%);
            color: var(--text-subtle);
            font-size: 14px;
            pointer-events: none;
        }

        /* Table Styling */
        .table-wrapper {
            width: 100%;
            overflow-x: auto;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            text-align: left;
            font-size: 13px;
        }
        thead th {
            background: #f8fafc;
            color: var(--text-muted);
            font-weight: 600;
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            padding: 12px 16px;
            border-bottom: 1px solid var(--border);
            white-space: nowrap;
        }
        tbody td {
            padding: 13px 16px;
            border-bottom: 1px solid var(--border-subtle);
            color: var(--text-main);
            vertical-align: middle;
        }
        tbody tr:hover {
            background: #f8fafc;
        }
        tbody tr:last-child td {
            border-bottom: none;
        }

        /* Cell Details */
        .code-qr {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            background: #f1f5f9;
            color: #0f172a;
            padding: 3px 8px;
            border-radius: 4px;
            font-size: 12px;
            font-weight: 600;
            border: 1px solid #e2e8f0;
            white-space: nowrap;
        }
        .code-ticket {
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
            color: var(--text-muted);
            font-size: 12px;
            white-space: nowrap;
        }
        .guest-name {
            font-weight: 600;
            color: var(--text-main);
        }
        .guest-type {
            font-size: 11px;
            color: var(--text-muted);
        }
        .text-muted { color: var(--text-subtle); }
        .text-center { text-align: center; }
        .font-medium { font-weight: 600; }
        .text-date {
            font-size: 12px;
            color: var(--text-muted);
            white-space: nowrap;
        }
        .score-pill {
            display: inline-block;
            background: var(--surface-subtle);
            padding: 2px 8px;
            border-radius: var(--radius-sm);
            font-weight: 700;
        }
        .score-max {
            font-size: 11px;
            font-weight: 400;
            color: var(--text-muted);
        }

        /* Badges */
        .badge {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 3px 9px;
            border-radius: 9999px;
            font-size: 12px;
            font-weight: 600;
            white-space: nowrap;
        }
        .dot {
            width: 6px;
            height: 6px;
            border-radius: 50%;
        }
        .badge-success { background: #dcfce7; color: #15803d; }
        .dot-success { background: #16a34a; }

        .badge-warning { background: #fef3c7; color: #b45309; }
        .dot-warning { background: #d97706; }

        .badge-info { background: #e0f2fe; color: #0369a1; }
        .dot-info { background: #0284c7; }

        .badge-neutral { background: #f1f5f9; color: #475569; }
        .dot-neutral { background: #94a3b8; }

        .badge-win { background: #ede9fe; color: #6d28d9; border: 1px solid #ddd6fe; }
        .badge-lose { background: #fee2e2; color: #b91c1c; }
        .badge-retry { background: #fef3c7; color: #b45309; }

        .tag {
            display: inline-block;
            padding: 2px 6px;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.04em;
        }
        .tag-api { background: #0284c7; color: #ffffff; }
        .tag-offline { background: #64748b; color: #ffffff; }

        .machine-tag {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            background: #f1f5f9;
            padding: 3px 8px;
            border-radius: var(--radius-sm);
            font-size: 12px;
            font-weight: 500;
            color: #334155;
            white-space: nowrap;
        }

        /* Empty State */
        .empty-state {
            padding: 56px 20px !important;
            text-align: center;
        }
        .empty-box {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
        }
        .empty-icon {
            font-size: 40px;
            margin-bottom: 4px;
            opacity: 0.7;
        }
        .empty-box h4 {
            font-size: 16px;
            font-weight: 600;
            color: var(--text-main);
        }
        .empty-box p {
            font-size: 13px;
            color: var(--text-muted);
            max-width: 420px;
        }

        /* Footer info */
        .footer {
            margin-top: 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 12px;
            color: var(--text-muted);
            flex-wrap: wrap;
            gap: 8px;
        }
        .footer-left {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        /* Banner alerts */
        .alert {
            padding: 12px 16px;
            border-radius: var(--radius-md);
            margin-bottom: 20px;
            font-size: 14px;
            display: flex;
            align-items: center;
            gap: 10px;
            box-shadow: var(--shadow-sm);
        }
        .alert-ok { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }
        .alert-err { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        .alert-icon { font-weight: bold; }

        /* Responsive Tablet & Mobile */
        @media (max-width: 900px) {
            body {
                padding: 18px 18px 36px;
            }
            .stats-grid {
                grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
                gap: 12px;
            }
            .stat-card {
                padding: 14px 16px;
            }
            .stat-value {
                font-size: 26px;
            }
        }

        @media (max-width: 600px) {
            body {
                padding: 14px 12px 28px;
            }
            .header {
                gap: 12px;
                padding-bottom: 16px;
                margin-bottom: 18px;
            }
            .header-title h1 {
                font-size: 17px;
            }
            .header-badges {
                width: 100%;
            }
            .stats-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr));
                gap: 10px;
                margin-bottom: 18px;
            }
            .stat-card {
                padding: 14px;
            }
            .stat-label {
                font-size: 12px;
            }
            .stat-value {
                font-size: 24px;
            }
            .table-header {
                padding: 14px;
            }
            .table-filter-box {
                width: 100%;
            }
            .table-filter {
                width: 100%;
                font-size: 16px;
            }
            thead th, tbody td {
                padding: 10px 12px;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <!-- Top Header -->
        <header class="header">
            <div class="header-brand">
                <div class="header-icon">🕹️</div>
                <div class="header-title">
                    <h1>Local Server — Riwayat Scan Gacha</h1>
                    <p>Monitoring transaksi QR, status bermain, dan mesin Unity secara real-time</p>
                </div>
            </div>

            <div class="header-badges">
                <span class="pill ${scanMode === "VENDOR_API" ? "pill-mode-api" : "pill-mode-local"}">
                    Mode: ${esc(scanMode)}
                </span>
                <span class="pill pill-online">
                    <span class="pulse-dot"></span>
                    Server Aktif :3012
                </span>
                <button class="btn-refresh" onclick="location.reload()">
                    🔄 Segarkan
                </button>
            </div>
        </header>

        ${banner}

        <!-- Stats Overview Cards -->
        <section class="stats-grid">
            <div class="stat-card card-total">
                <div class="stat-header">
                    <span class="stat-label">Total QR Discan</span>
                    <span class="stat-icon">📱</span>
                </div>
                <div class="stat-value">${totalScan}</div>
            </div>

            <div class="stat-card card-finished">
                <div class="stat-header">
                    <span class="stat-label">Selesai Game</span>
                    <span class="stat-icon">🎯</span>
                </div>
                <div class="stat-value">${totalUsed}</div>
            </div>

            <div class="stat-card card-win">
                <div class="stat-header">
                    <span class="stat-label">Menang Hadiah</span>
                    <span class="stat-icon">🏆</span>
                </div>
                <div class="stat-value">${totalWin}</div>
            </div>

            <div class="stat-card card-pending-disp">
                <div class="stat-header">
                    <span class="stat-label">Pending Dispense</span>
                    <span class="stat-icon">⏳</span>
                </div>
                <div class="stat-value">${totalPendingDispense}</div>
            </div>

            <div class="stat-card card-process">
                <div class="stat-header">
                    <span class="stat-label">Sedang Diproses</span>
                    <span class="stat-icon">⚡</span>
                </div>
                <div class="stat-value">${totalPending}</div>
            </div>

            <div class="stat-card card-machine">
                <div class="stat-header">
                    <span class="stat-label">Mesin Unity Aktif</span>
                    <span class="stat-icon">🖥️</span>
                </div>
                <div class="stat-value">${totalMachines}</div>
            </div>
        </section>

        <!-- Main Ledger Table -->
        <main class="table-card">
            <div class="table-header">
                <div class="table-title">
                    <span>📋 Log Transaksi & Tiket</span>
                    <span class="table-count" id="countBadge">${totalScan} data</span>
                </div>
                <div class="table-filter-box">
                    <span class="filter-icon">🔍</span>
                    <input type="text" id="searchInput" class="table-filter" placeholder="Cari QR, tiket, nama..." onkeyup="filterTable()">
                </div>
            </div>

            <div class="table-wrapper">
                <table id="ledgerTable">
                    <thead>
                        <tr>
                            <th>QR Code</th>
                            <th>Ticket ID</th>
                            <th>Pengunjung</th>
                            <th>Mode</th>
                            <th>Status</th>
                            <th class="text-center">Percobaan</th>
                            <th class="text-center">Skor</th>
                            <th>Hasil</th>
                            <th>Dispense</th>
                            <th>Waktu Scan</th>
                            <th>Mesin</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>
            </div>
        </main>

        <!-- Footer Info -->
        <footer class="footer">
            <div class="footer-left">
                <span>⏱️ Auto-refresh aktif (10 detik)</span>
                <span>•</span>
                <span>Default Hadiah: <b>${esc(winPrizeDefault)}</b></span>
            </div>
            <div>
                <span>Terakhir diperbarui: <span id="lastUpdated">-</span></span>
            </div>
        </footer>
    </div>

    <script>
        // Set waktu terakhir dimuat
        document.getElementById('lastUpdated').textContent = new Date().toLocaleTimeString('id-ID');

        // Client-side instant filter/search
        function filterTable() {
            var input = document.getElementById('searchInput');
            var filter = input.value.toLowerCase();
            var rows = document.querySelectorAll('#ledgerTable tbody tr.data-row');
            var visibleCount = 0;

            rows.forEach(function(row) {
                var text = row.textContent.toLowerCase();
                if (text.indexOf(filter) > -1) {
                    row.style.display = '';
                    visibleCount++;
                } else {
                    row.style.display = 'none';
                }
            });

            var countBadge = document.getElementById('countBadge');
            if (countBadge) {
                countBadge.textContent = filter ? visibleCount + ' ditemukan' : '${totalScan} data';
            }
        }

        // Auto-refresh tiap 10 detik tanpa mengganggu saat operator sedang mengetik pencarian
        setInterval(function () {
            var searchEl = document.getElementById('searchInput');
            if (searchEl && (document.activeElement === searchEl || searchEl.value.trim() !== '')) {
                return;
            }
            location.reload();
        }, 10000);
    </script>
</body>
</html>`;
}

module.exports = { renderDashboard, esc };
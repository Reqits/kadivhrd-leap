(function () {
    const style = document.createElement('style');
    style.textContent = `
        .notification-toggle {
            width: 42px;
            height: 42px;
            border: 1px solid #e2e8f0 !important;
            border-radius: 50% !important;
            display: inline-flex !important;
            align-items: center;
            justify-content: center;
            color: #475569 !important;
            background: #fff;
            box-shadow: 0 1px 3px rgba(15, 23, 42, .08);
        }

        .notification-toggle:hover,
        .notification-toggle.show {
            color: #0b66e4 !important;
            background: #f8fafc;
        }

        .notification-toggle .notification-count {
            position: absolute;
            top: -3px;
            right: -2px;
            min-width: 18px;
            height: 18px;
            padding: 0 4px;
            border: 2px solid #fff;
            border-radius: 999px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: #ef4444;
            color: #fff;
            font-size: .67rem;
            font-weight: 700;
            line-height: 1;
        }

        .notification-menu {
            width: min(390px, calc(100vw - 24px));
            max-height: 520px;
            padding: 0;
            overflow: hidden;
            border: 1px solid #e2e8f0 !important;
            border-radius: 12px !important;
            box-shadow: 0 12px 30px rgba(15, 23, 42, .16) !important;
        }

        .notification-menu-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 14px 18px;
            border-bottom: 1px solid #e2e8f0;
            background: #fff;
        }

        .notification-menu-header h6 {
            margin: 0;
            color: #0f172a;
            font-size: 1rem;
            font-weight: 700;
        }

        .notification-menu-header button {
            padding: 0;
            border: 0;
            background: transparent;
            color: #0b66e4;
            font-size: .82rem;
            font-weight: 500;
        }

        .notification-list {
            max-height: 450px;
            overflow-y: auto;
        }

        .notification-item {
            display: flex;
            gap: 13px;
            padding: 14px 18px;
            border-bottom: 1px solid #e2e8f0;
            color: #334155;
            text-decoration: none;
            transition: background .15s ease;
        }

        .notification-item:last-child {
            border-bottom: 0;
        }

        .notification-item:hover {
            background: #f8fafc;
            color: #334155;
        }

        .notification-item.is-read {
            opacity: .72;
        }

        .notification-icon {
            width: 44px;
            height: 44px;
            border-radius: 50%;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            color: #fff;
            font-size: 1.15rem;
        }

        .notification-icon.absence { background: #20b26b; }
        .notification-icon.sp { background: #3b82f6; }
        .notification-icon.training { background: #64748b; }
        .notification-icon.probation { background: #14b8a6; }

        .notification-copy {
            min-width: 0;
            flex: 1;
        }

        .notification-title {
            display: flex;
            align-items: center;
            gap: 7px;
            margin-bottom: 3px;
            color: #0f172a;
            font-size: .92rem;
            font-weight: 600;
            line-height: 1.35;
        }

        .notification-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            flex-shrink: 0;
            background: #ef4444;
        }

        .notification-item.is-read .notification-dot {
            display: none;
        }

        .notification-description,
        .notification-time {
            display: block;
            color: #64748b;
            font-size: .81rem;
            line-height: 1.45;
        }

        .notification-time {
            margin-top: 3px;
        }

        @media (max-width: 575.98px) {
            .notification-menu {
                position: fixed !important;
                top: 66px !important;
                right: 12px !important;
                left: 12px !important;
                width: auto;
                transform: none !important;
            }
        }
    `;
    document.head.appendChild(style);

    const notifications = [
        {
            id: 'absence',
            icon: 'bi-check-lg',
            iconClass: 'absence',
            title: 'Keterangan absensi disetujui',
            description: 'Kary Pratama · 3 Des 2026 · Lupa check-out',
            time: '11 Des 2026, 13:21'
        },
        {
            id: 'sp',
            icon: 'bi-send-fill',
            iconClass: 'sp',
            title: 'Terbitkan SP untuk Kadiv HRD',
            description: 'PSK-0003 · disetujui Kepala Lep, atas pengajuan Bernie',
            time: '11 Des 2026, 13:18'
        },
        {
            id: 'training',
            icon: 'bi-mortarboard',
            iconClass: 'training',
            title: 'Karyawan tidak lolos training',
            description: 'Franky · tidak lolos probation',
            time: '26 Nov 2026, 09:05'
        },
        {
            id: 'probation',
            icon: 'bi-person-check-fill',
            iconClass: 'probation',
            title: 'Evaluasi probation masuk',
            description: 'Rorona Zoro · evaluasi masuk via WA. Siap dinilai',
            time: '25 Nov 2026, 15:42'
        }
    ];

    function getReadIds() {
        try {
            return JSON.parse(localStorage.getItem('leap-notifications-read') || '[]');
        } catch (error) {
            return [];
        }
    }

    function saveReadIds(ids) {
        localStorage.setItem('leap-notifications-read', JSON.stringify(ids));
    }

    function initializeNotifications() {
        const rightNav = document.querySelector('.app-header .navbar-nav.ms-auto');
        if (!rightNav || rightNav.querySelector('[data-leap-notifications]')) return;

        const existing = rightNav.querySelector('li.dropdown > a[aria-label="Notifikasi"]');
        if (existing) existing.closest('li').remove();

        const item = document.createElement('li');
        item.className = 'nav-item dropdown';
        item.dataset.leapNotifications = 'true';
        item.innerHTML = `
            <a class="nav-link notification-toggle position-relative" href="#" role="button"
               data-bs-toggle="dropdown" aria-expanded="false" aria-label="Notifikasi">
                <i class="bi bi-bell fs-5"></i>
                <span class="notification-count" aria-label="Jumlah notifikasi belum dibaca"></span>
            </a>
            <div class="dropdown-menu dropdown-menu-end notification-menu">
                <div class="notification-menu-header">
                    <h6>Notifikasi</h6>
                    <button type="button" data-mark-all-read>Tandai semua dibaca</button>
                </div>
                <div class="notification-list">
                    ${notifications.map((notification) => `
                        <a class="notification-item" href="#" data-notification-id="${notification.id}">
                            <span class="notification-icon ${notification.iconClass}">
                                <i class="bi ${notification.icon}"></i>
                            </span>
                            <span class="notification-copy">
                                <span class="notification-title">
                                    ${notification.title}
                                    <span class="notification-dot" aria-hidden="true"></span>
                                </span>
                                <span class="notification-description">${notification.description}</span>
                                <span class="notification-time">${notification.time}</span>
                            </span>
                        </a>
                    `).join('')}
                </div>
            </div>
        `;

        rightNav.insertBefore(item, rightNav.firstElementChild);

        const readIds = new Set(getReadIds());

        function render() {
            const unreadCount = notifications.filter((notification) => !readIds.has(notification.id)).length;
            const countBadge = item.querySelector('.notification-count');
            countBadge.textContent = unreadCount;
            countBadge.hidden = unreadCount === 0;

            item.querySelectorAll('[data-notification-id]').forEach((link) => {
                link.classList.toggle('is-read', readIds.has(link.dataset.notificationId));
            });
        }

        item.querySelector('[data-mark-all-read]').addEventListener('click', (event) => {
            event.preventDefault();
            notifications.forEach((notification) => readIds.add(notification.id));
            saveReadIds([...readIds]);
            render();
        });

        item.querySelectorAll('[data-notification-id]').forEach((link) => {
            link.addEventListener('click', (event) => {
                event.preventDefault();
                readIds.add(link.dataset.notificationId);
                saveReadIds([...readIds]);
                render();
            });
        });

        render();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeNotifications);
    } else {
        initializeNotifications();
    }
})();

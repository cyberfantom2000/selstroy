import { AuthEvents, PopupEvents } from '../../core/events.mjs';


export class AdminSessionController {
    constructor({element, session, bus}) {
        this.session = session;
        this.bus = bus;
        this.navigation = element.querySelector('#mobile-menu-2');
        this.status = element.querySelector('[name="session-status"]');
        this.retryButton = element.querySelector('[name="retry-session"]');
        this.logoutButton = element.querySelector('[name="logout"]');

        this.retryButton.addEventListener('click', () => this.start());
        this.logoutButton.addEventListener('click', () => this.logout());
        this.bus.on(AuthEvents.Ended, () => window.location.replace('/admin/login'));
    }

    async start() {
        this.retryButton.classList.add('hidden');
        this.status.textContent = 'Проверяем сессию…';
        try {
            await this.session.refresh();
        } catch {
            if (!this.session.ended) {
                this.status.textContent = 'Не удалось восстановить сессию.';
                this.retryButton.classList.remove('hidden');
                this.retryButton.focus();
            }
            return;
        }

        this.status.textContent = '';
        this.navigation.inert = false;
        this.logoutButton.disabled = false;
        window.addEventListener('pageshow', event => {
            if (event.persisted)
                this.restore();
        });
        this.bus.emit(AuthEvents.Ready);
    }

    async restore() {
        try {
            await this.session.refresh();
        } catch {
            if (!this.session.ended)
                this.bus.emit(PopupEvents.Message.Err.Show, 'Не удалось восстановить сессию. Попробуйте снова.');
        }
    }

    async logout() {
        this.logoutButton.disabled = true;
        try {
            await this.session.logout();
        } catch {
            if (!this.session.ended) {
                this.bus.emit(PopupEvents.Message.Err.Show, 'Не удалось выйти. Попробуйте ещё раз.');
                this.logoutButton.disabled = false;
                this.logoutButton.focus();
            }
        }
    }
}

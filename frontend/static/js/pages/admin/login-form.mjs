import { AuthEvents } from '../../core/events.mjs';


export class AdminLoginForm {
    constructor({element, bus}) {
        this.form = element;
        this.bus = bus;
        this.fields = element.querySelector('fieldset');
        this.submitButton = element.querySelector('[type="submit"]');
        this.feedback = element.querySelector('[name="error"]');

        if (!globalThis.crypto?.subtle) {
            this.feedback.textContent = 'Для входа откройте страницу через HTTPS или localhost.';
            return;
        }

        this.form.addEventListener('submit', event => {
            event.preventDefault();
            this.submit();
        });
        this.bus.on(AuthEvents.Error, error => this.showError(error));
        this.submitButton.disabled = false;
    }

    submit() {
        if (this.fields.disabled)
            return;

        const username = this.form.elements.username.value.trim();
        const password = this.form.elements.password.value;
        if (!username) {
            this.feedback.textContent = 'Введите логин.';
            this.form.elements.username.focus();
            return;
        }

        this.feedback.textContent = '';
        this.setBusy(true);
        this.bus.emit(AuthEvents.Request.Login, {username, password});
    }

    setBusy(busy) {
        this.fields.disabled = busy;
        this.form.setAttribute('aria-busy', String(busy));
        this.submitButton.textContent = busy ? 'Входим…' : 'Войти';
    }

    showError(error) {
        this.feedback.textContent = this.errorMessage(error);
        this.setBusy(false);
        const focusTarget = error.status === 401 ? this.form.elements.password : this.submitButton;
        focusTarget.focus();
    }

    errorMessage(error) {
        if (error.status === 401)
            return 'Неверный логин или пароль.';

        if (error.status === 429) {
            const minutes = Math.ceil(error.retryAfter / 60);
            return minutes > 0
                ? `Слишком много попыток входа. Повторите через ${minutes} мин.`
                : 'Слишком много попыток входа. Попробуйте позже.';
        }

        if (error instanceof TypeError)
            return 'Не удалось связаться с сервером. Проверьте подключение и попробуйте снова.';

        return 'Не удалось войти. Попробуйте снова.';
    }
}

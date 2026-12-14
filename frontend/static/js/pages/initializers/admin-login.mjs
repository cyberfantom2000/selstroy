import { AuthApi } from '../../api/auth.mjs';
import { DomRegistry } from '../../core/dom-registry.mjs';
import { EventBus } from '../../core/event-bus.mjs';
import { AuthEvents } from '../../core/events.mjs';
import { AuthStore } from '../../store/auth.mjs';
import { AdminLoginForm } from '../admin/login-form.mjs';


document.addEventListener('DOMContentLoaded', () => {
    const bus = new EventBus();
    const registry = new DomRegistry();
    registry.register('admin-login-form', '#admin-login-form');

    const api = new AuthApi();
    const store = new AuthStore({api, bus});
    new AdminLoginForm({element: registry.get('admin-login-form'), bus});

    bus.on(AuthEvents.Request.Login, data => store.login(data));
    bus.on(AuthEvents.Success, () => window.location.replace('/admin'));
});

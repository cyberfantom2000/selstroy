import { ModalWithTwoButtons } from './modal.mjs';
import { EditorEvents } from '../core/events.mjs';


export class FormModal extends ModalWithTwoButtons {
    constructor({element, bus}) {
        super(element);
        this.bus = bus;
        this.busy = false;
        this.form = element.querySelector('form');
        this.fields = this.form.querySelector('fieldset');
        this.heading = element.querySelector('h2');
        this.inputs = Object.fromEntries([...this.form.querySelectorAll('input, textarea, select')].map(input => [input.name, input]));
        this.keyHandler = event => this.trapFocus(event);

        this.submitButton.onclick = null;
        this.form.onsubmit = event => {
            event.preventDefault();
            this.submit();
        };
        for (const input of Object.values(this.inputs)) {
            input.addEventListener('input', () => {
                input.setCustomValidity('');
                input.removeAttribute('aria-invalid');
            });
            input.oninvalid = () => input.setAttribute('aria-invalid', 'true');
        }

        bus.on(EditorEvents.State, ({editor, busy}) => {
            if (editor === this.element.id)
                this.setBusy(busy);
        });
        bus.on(EditorEvents.Saved, editor => {
            if (editor === this.element.id)
                this.hide();
        });
    }

    setBusy(busy) {
        this.busy = busy;
        this.element.setAttribute('aria-busy', String(busy));
        this.fields.disabled = busy;
        this.submitButton.disabled = busy;
        this.rejectButton.disabled = busy;
        this.closeButton.disabled = busy;
    }

    open(payload) {
        if (!this.busy) {
            this.payload = payload;
            this.heading.textContent = payload.title;
            this.form.reset();
            for (const input of Object.values(this.inputs)) {
                input.setCustomValidity('');
                input.removeAttribute('aria-invalid');
            }
            this.update(payload.data ?? {});

            this.previousFocus = document.activeElement;
            this.wasScrollLocked = document.documentElement.classList.contains('overflow-hidden');

            document.documentElement.classList.add('overflow-hidden');
            super.show();
            document.addEventListener('keydown', this.keyHandler);

            this.form.scrollTop = 0;
            const first = [...this.form.querySelectorAll('input, textarea, select, button')]
                .find(control => control.getClientRects().length);
            (first ?? this.closeButton).focus({preventScroll: true});
        }
    }

    validate() {
        for (const input of this.form.querySelectorAll('input[type="text"][required], textarea[required]'))
            input.setCustomValidity(input.value.trim() ? '' : 'Заполните поле');

        this.validateFields();
        return this.form.reportValidity();
    }

    validateFields() {}

    submit() {
        if (!this.busy && this.validate())
            this.submitClicked(this.data());
    }

    reject() {
        if (!this.busy)
            super.reject();
    }

    hide() {
        const wasOpen = !this.element.classList.contains('hidden');
        super.hide();
        document.removeEventListener('keydown', this.keyHandler);
        if (wasOpen) {
            document.documentElement.classList.toggle('overflow-hidden', this.wasScrollLocked);
            this.previousFocus?.focus({preventScroll: true});
            this.previousFocus = null;
        }
    }

    trapFocus(event) {
        if (event.key === 'Tab' && this.isTopmost()) {
            const controls = [...this.element.querySelectorAll('input, textarea, select, button, a[href]')]
                .filter(control => !control.matches(':disabled') && control.getClientRects().length);
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (!first) {
                event.preventDefault();
            } else if (!this.element.contains(document.activeElement) || (!event.shiftKey && document.activeElement === last)) {
                event.preventDefault();
                first.focus();
            } else if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            }
        }
    }
}

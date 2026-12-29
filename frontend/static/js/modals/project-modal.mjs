import { ModalWithTwoButtons } from './modal.mjs';
import { ModalEvents, ProjectEvents } from '../core/events.mjs';
import { projectPagePath } from '../api/base-urls.mjs';


export class ProjectModal extends ModalWithTwoButtons {
    constructor({registry, bus}) {
        super(registry.get('project-modal'));
        this.bus = bus;
        this.busy = false;
        this.form = this.element.querySelector('form');
        this.fields = this.form.querySelector('fieldset');
        this.inputs = Object.fromEntries([...this.form.querySelectorAll('input')].map(input => [input.name, input]));
        this.heading = this.element.querySelector('h2');
        this.identifier = this.element.querySelector('[name="identifier"]');
        this.path = this.element.querySelector('[name="project-path"]');
        this.keyHandler = event => this.trapFocus(event);

        this.form.onsubmit = event => {
            event.preventDefault();
            this.submit();
        };
        this.submitButton.onclick = null;
        for (const input of Object.values(this.inputs)) {
            input.oninput = () => {
                input.setCustomValidity('');
                input.removeAttribute('aria-invalid');
                if (input === this.inputs.squareMin) {
                    this.inputs.squareMax.setCustomValidity('');
                    this.inputs.squareMax.removeAttribute('aria-invalid');
                }
            };
            input.oninvalid = () => input.setAttribute('aria-invalid', 'true');
        }
        this.inputs.slug.addEventListener('input', () => this.updatePath());

        this.bus.on(ModalEvents.Project.Open, payload => this.openProject(payload));
        this.bus.on(ProjectEvents.Saved, () => this.hide());
        this.bus.on(ProjectEvents.State, ({busy}) => {
            this.busy = busy;
            this.element.setAttribute('aria-busy', String(busy));
            this.fields.disabled = busy;
            this.submitButton.disabled = busy;
            this.rejectButton.disabled = busy;
            this.closeButton.disabled = busy;
        });
        this.rejectClicked = () => this.bus.emit(ModalEvents.Project.Rejected);
    }

    openProject({data = {}}) {
        if (!this.busy) {
            this.id = data.id;
            this.heading.textContent = this.id ? 'Редактировать проект' : 'Создать проект';
            for (const [name, input] of Object.entries(this.inputs)) {
                if (input.type === 'checkbox')
                    input.checked = data[name] ?? true;
                else
                    input.value = data[name] ?? input.defaultValue;

                input.setCustomValidity('');
                input.removeAttribute('aria-invalid');
            }
            this.identifier.classList.toggle('hidden', !this.id);
            this.identifier.querySelector('span').textContent = this.id ?? '';
            this.updatePath();

            this.previousFocus = document.activeElement;
            this.wasScrollLocked = document.documentElement.classList.contains('overflow-hidden');

            document.documentElement.classList.add('overflow-hidden');
            super.show();
            document.addEventListener('keydown', this.keyHandler);

            this.form.scrollTop = 0;
            this.inputs.title.focus({preventScroll: true});
        }
    }

    updatePath() {
        this.path.textContent = projectPagePath(this.inputs.slug.value.trim() || 'адрес-проекта');
    }

    data() {
        const result = {
            title: this.inputs.title.value.trim(),
            slug: this.inputs.slug.value.trim(),
            squareMin: this.inputs.squareMin.valueAsNumber,
            squareMax: this.inputs.squareMax.valueAsNumber,
            releaseDate: this.inputs.releaseDate.value.trim(),
            saleStatus: this.inputs.saleStatus.value.trim(),
            tags: this.inputs.tags.value.trim(),
            position: this.inputs.position.valueAsNumber,
            isDraft: this.inputs.isDraft.checked,
        };
        if (this.id)
            result.id = this.id;

        return result;
    }

    validate() {
        for (const name of ['title', 'slug', 'releaseDate', 'saleStatus']) {
            const input = this.inputs[name];
            input.setCustomValidity(input.value.trim() ? '' : 'Заполните поле');
        }

        const slug = this.inputs.slug.value.trim();
        if (slug && (!/^[^\s/?#]+$/u.test(slug) || slug === '.' || slug === '..'))
            this.inputs.slug.setCustomValidity('Укажите часть адреса без пробелов, /, ? и #');

        const min = this.inputs.squareMin.valueAsNumber;
        const max = this.inputs.squareMax.valueAsNumber;
        const rangeInvalid = Number.isFinite(min) && Number.isFinite(max) && max < min;
        this.inputs.squareMax.setCustomValidity(rangeInvalid ? 'Максимальная площадь не может быть меньше минимальной' : '');

        return this.form.reportValidity();
    }

    submit() {
        if (!this.busy && this.validate())
            this.bus.emit(ModalEvents.Project.Confirmed, this.data());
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
            this.form.reset();
            this.id = null;
        }
    }

    trapFocus(event) {
        if (event.key === 'Tab') {
            const controls = [...this.element.querySelectorAll('input, button')]
                .filter(control => !control.matches(':disabled') && control.getClientRects().length);
            if (controls.length) {
                const first = controls[0];
                const last = controls[controls.length - 1];
                if (!this.element.contains(document.activeElement)) {
                    event.preventDefault();
                    first.focus();
                } else if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            } else {
                event.preventDefault();
            }
        }
    }
}

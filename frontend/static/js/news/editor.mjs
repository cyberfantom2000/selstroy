import { ModalWithTwoButtons } from '../modals/modal.mjs';
import { NewsPhotoPicker } from './photo-picker.mjs';
import { NewsEvents, ModalEvents } from '../core/events.mjs';


export class NewsEditor extends ModalWithTwoButtons {
    constructor({registry, bus}) {
        super(registry.get('news-editor'));
        this.bus = bus;
        this.busy = false;
        this.form = this.element.querySelector('form');
        this.fields = this.form.querySelector('fieldset');
        this.title = this.form.querySelector('[name="title"]');
        this.text = this.form.querySelector('[name="text"]');
        this.draft = this.form.querySelector('[name="is-draft"]');
        this.heading = this.element.querySelector('h2');
        this.photos = new NewsPhotoPicker({element: this.element.querySelector('[name="photo-picker"]'), registry});
        this.keyHandler = event => this.trapFocus(event);

        this.form.onsubmit = event => {
            event.preventDefault();
            this.submit();
        };
        for (const input of [this.title, this.text])
            input.oninput = () => input.setCustomValidity('');

        this.bus.on(ModalEvents.News.Open, data => this.openNews(data));
        this.bus.on(NewsEvents.Images, images => this.photos.setLibrary(images));
        this.bus.on(NewsEvents.Saved, () => this.hide());
        this.bus.on(NewsEvents.State, ({busy}) => {
            this.busy = busy;
            this.element.setAttribute('aria-busy', String(busy));
            this.fields.disabled = busy;
            this.submitButton.disabled = busy;
            this.rejectButton.disabled = busy;
        });
    }

    openNews(data) {
        this.id = data?.id;
        this.heading.textContent = this.id ? 'Редактировать новость' : 'Создать новость';
        this.title.value = data?.title ?? '';
        this.text.value = data?.text ?? '';
        this.draft.checked = data?.isDraft ?? true;

        this.title.setCustomValidity('');
        this.text.setCustomValidity('');

        this.photos.setImages(data?.images ?? []);
        this.photos.setLibrary(null);

        this.previousFocus = document.activeElement;
        this.wasScrollLocked = document.documentElement.classList.contains('overflow-hidden');

        document.documentElement.classList.add('overflow-hidden');
        super.show();
        document.addEventListener('keydown', this.keyHandler);

        this.form.scrollTop = 0;
        this.title.focus({preventScroll: true});
    }

    submit() {
        if (!this.busy) {
            for (const input of [this.title, this.text])
                input.setCustomValidity(input.value.trim() ? '' : 'Заполните поле');

            if (this.form.reportValidity()) {
                const data = {
                    title: this.title.value,
                    text: this.text.value,
                    isDraft: this.draft.checked,
                    images: this.photos.images,
                };
                if (this.id)
                    data.id = this.id;

                this.bus.emit(NewsEvents.Request.Save, data);
            }
        }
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
            this.photos.setImages([]);
            this.photos.setLibrary(null);
            this.form.reset();
            this.id = null;
        }
    }

    trapFocus(event) {
        if (event.key === 'Tab') {
            const controls = [...this.element.querySelectorAll('input, textarea, button')]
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

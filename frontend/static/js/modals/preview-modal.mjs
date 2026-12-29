import { Modal } from './modal.mjs';


export class PreviewModal extends Modal {
    show() {
        const opening = this.element.classList.contains('hidden');
        if (opening) {
            this.previousFocus = document.activeElement;
            this.wasScrollLocked = document.documentElement.classList.contains('overflow-hidden');
            document.documentElement.classList.add('overflow-hidden');
        }

        super.show();
        if (opening)
            this.closeButton.focus({preventScroll: true});
    }

    hide() {
        const wasOpen = !this.element.classList.contains('hidden');
        super.hide();
        if (wasOpen) {
            document.documentElement.classList.toggle('overflow-hidden', this.wasScrollLocked);
            this.previousFocus?.focus({preventScroll: true});
            this.previousFocus = null;
        }
    }
}

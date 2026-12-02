import { NewsItem } from '../item.mjs';
import { NewsEvents } from '../../core/events.mjs';


export class NewsItemAdmin extends NewsItem {
    constructor({registry, bus}) {
        super({registry, bus});
        this.status = this.element.querySelector('[name="status"]');
        this.draftButton = this.element.querySelector('[name="draft-button"]');

        this.element.querySelector('[name="actions"]').classList.remove('hidden');
        this.status.classList.remove('hidden');
        this.element.querySelector('[name="edit-button"]').onclick = () => bus.emit(NewsEvents.Request.Edit, this.id);
        this.draftButton.onclick = () => bus.emit(NewsEvents.Request.ToggleDraft, this.id);
        this.element.querySelector('[name="delete-button"]').onclick = () => bus.emit(NewsEvents.Request.Remove, this.id);
    }

    update(data) {
        super.update(data);
        this.status.textContent = data.isDraft ? 'Черновик' : 'Опубликовано';
        this.draftButton.title = data.isDraft ? 'Опубликовать' : 'Сделать черновиком';
        this.draftButton.setAttribute('aria-label', this.draftButton.title);
        this.draftButton.classList.toggle('text-primary-500', data.isDraft);
        this.draftButton.classList.toggle('dark:text-primary-500', data.isDraft);
    }
}

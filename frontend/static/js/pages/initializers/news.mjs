import { bus, registry } from './base.mjs';
import { NewsApi } from '../../api/news.mjs';
import { NewsStore } from '../../store/news.mjs';
import { NewsEvents, PopupEvents } from '../../core/events.mjs';
import { NewsList } from '../../news/list.mjs';
import { GalleryPreview } from '../../components/gallery-preview.mjs';


document.addEventListener('DOMContentLoaded', () => {
    registry.register('news-page', '#news-page');
    registry.register('news-item-template', '#news-item-template');
    registry.register('carousel-dot-template', '#carousel-dot-template');
    registry.register('carousel-slide-template', '#carousel-slide-template');
    registry.register('gallery-preview-modal', '#gallery-preview-modal');

    const api = new NewsApi();
    const store = new NewsStore({api, bus});
    const list = new NewsList({
        element: registry.get('news-page'),
        registry: registry,
        bus: bus,
    });
    const preview = new GalleryPreview({registry, bus});

    bus.on(NewsEvents.Error, () => bus.emit(PopupEvents.Message.Err.Show, 'Не удалось загрузить новости. Попробуйте обновить страницу.'));
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden)
            store.load();
    });
    window.addEventListener('pageshow', event => {
        if (event.persisted)
            store.load();
    });
    store.load();
});

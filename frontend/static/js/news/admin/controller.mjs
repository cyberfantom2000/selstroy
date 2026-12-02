import { NewsEvents, ModalEvents, PopupEvents } from '../../core/events.mjs';


export class AdminNewsController {
    constructor({bus, store}) {
        this.bus = bus;
        this.store = store;
        this.busy = false;

        this.bus.on(NewsEvents.Error, (type, error) => this.bus.emit(PopupEvents.Message.Err.Show, error));
        this.bus.on(NewsEvents.Request.Load, () => this.load());
        this.bus.on(NewsEvents.Request.Create, () => this.edit());
        this.bus.on(NewsEvents.Request.Edit, id => this.edit(id));
        this.bus.on(NewsEvents.Request.Save, async data => {
            const saved = await this.run(() => this.store.save(data));
            if (saved) {
                this.bus.emit(NewsEvents.Saved);
                this.bus.emit(PopupEvents.Message.Inf.Show, 'Новость сохранена');
            }
        });
        this.bus.on(NewsEvents.Request.ToggleDraft, id => {
            const post = this.store.posts.find(item => item.id === id);
            if (post)
                this.run(() => this.store.save({id, isDraft: !post.isDraft}));
        });
        this.bus.on(NewsEvents.Request.Remove, id => {
            if (!this.busy) {
                const post = this.store.posts.find(item => item.id === id);
                if (post) {
                    this.bus.emit(ModalEvents.Confirm.Open, {
                        type: NewsEvents.Request.Remove,
                        style: 'danger',
                        text: `Удалить новость «${post.title}»? Фотографии останутся в медиатеке.`,
                        data: id,
                    });
                }
            }
        });
        this.bus.on(ModalEvents.Confirm.Confirmed, payload => {
            if (payload.type === NewsEvents.Request.Remove)
                this.run(() => this.store.remove(payload.data));
        });
    }

    async load() {
        return await this.run(() => this.store.load());
    }

    edit(id) {
        if (!this.busy) {
            const post = id ? this.store.posts.find(item => item.id === id) : null;
            if (!id || post) {
                this.bus.emit(ModalEvents.News.Open, post);
                this.store.loadImages();
            }
        }
    }

    async run(action) {
        let result = null;
        if (!this.busy) {
            this.busy = true;
            this.bus.emit(NewsEvents.State, {busy: true});
            try {
                result = await action();
            } finally {
                this.busy = false;
                this.bus.emit(NewsEvents.State, {busy: false});
            }
        }
        return result;
    }
}

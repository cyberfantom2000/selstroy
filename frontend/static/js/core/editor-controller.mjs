import { EditorEvents, PopupEvents } from './events.mjs';


export class EditorController {
    constructor(bus) {
        this.bus = bus;
        this.busy = false;
    }

    async run(editor, action) {
        if (!this.busy) {
            this.busy = true;
            this.bus.emit(EditorEvents.State, {editor, busy: true});
            try {
                const result = await action();
                if (result)
                    this.bus.emit(EditorEvents.Saved, editor);
            } catch (error) {
                this.bus.emit(PopupEvents.Message.Err.Show, error.toString());
            } finally {
                this.busy = false;
                this.bus.emit(EditorEvents.State, {editor, busy: false});
            }
        }
    }
}

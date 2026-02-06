import { observable } from "mobx";
import { NodeStore } from "./NodeStore";

/**
 * VideoNodeStores display a video.
 * Extends NodeStore.
 */
export class VideoNodeStore extends NodeStore {

    constructor(initializer: Partial<VideoNodeStore>) {
        super();
        Object.assign(this, initializer);
    }

    @observable
    public title: string = "";

    @observable
    public url: string | undefined; //url of the displayed video
}


export const MediaEvents = {
    Request: {
        Open: 'media:open:request',
        CopyId: 'media:copy:id:request',
        CopyLink: 'media:copy:link:request',
        Download: 'media:download:request',
        Remove: 'media:remove:request',
        Upload: 'media:upload:request',
    },
    Update: 'media:update',
    Clear: 'media:clear',
    Error: 'media:error',
};


export const MediaErrorType = {
    Upload: 'upload',
    Download: 'download',
};


export const PromoEvents = {
    Request: {
        Create: 'promo:create:request',
        Edit: 'promo:edit:request',
        ToggleDraft: 'promo:toggle:draft:request',
        Remove: 'promo:remove:request'
    },
    Update: 'promo:update',
    Images: 'promo:images',
    Clear: 'promo:clear',
    Error: 'promo:error',
};


export const NewsEvents = {
    Request: {
        Load: 'news:load:request',
        Create: 'news:create:request',
        Edit: 'news:edit:request',
        Save: 'news:save:request',
        ToggleDraft: 'news:toggle:draft:request',
        Remove: 'news:remove:request',
    },
    Update: 'news:update',
    Images: 'news:images',
    State: 'news:state',
    Saved: 'news:saved',
    Error: 'news:error',
};


export const ProjectEvents = {
    Request: {
        File: {
            Open: 'project:file:open:request',
            Create: 'project:file:add:request',
            Edit: 'project:file:edit:request',
            Remove: 'project:file:remove:request',
        },
        ProjectDetail: {
            Create: 'project:detail:create:request',
            Edit: 'project:detail:edit:request',
            Remove: 'project:detail:remove:request',
        },
        Project: {
            Create: 'project:create:request',
            Edit: 'project:edit:request',
            Preview: 'project:preview:request',
            ToggleDraft: 'project:toggle:draft:request',
            Remove: 'project:remove:request'
        }
    },
    Update: 'project:update',
    Media: 'project:media',
    Images: 'project:images',
    State: 'project:state',
    Saved: 'project:saved',
    Clear: 'project:clear',
    Error: 'project:error',
};


export const ProjectFileType = {
    Preview: 'preview',
    CatalogPreview: 'catalog-preview',
    MasterPlan: 'master-plan',
    FloorPlan: 'floor-plan',
    LiveMap: 'live-map',
    Detail: 'detail',
    Description: 'description',
};

export const ProjectDetailType = {
    Description: 'description',
    Detail: 'detail',
};


export const ApartmentEvents = {
    Request: {
        Image: {
            Open: 'apartment:image:open:request',
            Create: 'apartment:image:add:request',
            Edit: 'apartment:image:edit:request',
            Remove: 'apartment:image:remove:request',
        },
        Floor: {
            Create: 'apartment:floor:create',
            Edit: 'apartment:floor:edit',
            Remove: 'apartment:floor:remove',
        },
        Apartment: {
            Create: 'apartment:create:request',
            Edit: 'apartment:edit:request',
            Preview: 'apartment:preview:request',
            ToggleDraft: 'apartment:toggle:draft:request',
            Remove: 'apartment:remove:request'
        }
    },
    Update: 'apartment:update',
    Media: 'apartment:media',
    Images: 'apartment:images',
    Clear: 'apartment:clear',
    Error: 'apartment:error'
};


export const SearchEvents = {
    Request: 'search:request',
    Changed: 'search:changed',
    Loading: 'search:loading',
    Filters: 'search:filters',
    Result: 'search:result',
    Apply: 'search:apply',
    Error: 'search:error',
};


export const GalleryEvents = {
    Request: {
        Open: 'gallery:item:open:request',
        Create: 'gallery:item:create:request',
        Edit: 'gallery:item:edit:request',
        Remove: 'gallery:item:remove:request'
    },
    Update: 'gallery:update',
    Images: 'gallery:images',
    Clear: 'gallery:clear',
    Error: 'gallery:error',
};


export const SiteSettingsEvents = {
    Request: {
        SaveStatistics: 'settings:statistics:save:request',
        EditImage: 'settings:image:edit:request',
        RemoveImage: 'settings:image:remove:request',
    },
    Update: 'settings:update',
    Images: 'settings:images',
    State: 'settings:state',
    Error: 'settings:error',
};


export const ModelErrorType = {
    Load: 'load',
    Update: 'update',
    Create: 'create',
    Edit: 'download',
    Remove: 'remove',
};


export const NavigationEvents = {
    NotFound: 'navigation:not-found',
};


export const ModalEvents = {
    ProjectImage: {
        Open: 'modal:project:image:open',
    },
    Confirm: {
        Open: 'modal:confirm:open',
        Confirmed: 'modal:confirm:confirmed',
        Rejected: 'modal:confirm:rejected',
    },
    Tooltip: {
        Open: 'modal:tooltip:open',
        Rejected: 'modal:tooltip:rejected'
    },
    Media: {
        Open: 'modal:media:open',
    },
    Promo: {
        Open: 'modal:promo:open',
        Confirmed: 'modal:promo:confirmed',
        Rejected: 'modal:promo:rejected',
    },
    News: {
        Open: 'modal:news:open',
    },
    Project : {
        Open: 'modal:project:open',
        Confirmed: 'modal:project:confirmed',
        Rejected: 'modal:project:rejected',
    },
    ProjectDetail: {
        Open: 'modal:project:detail:open',
        Confirmed: 'modal:project:detail:confirmed',
        Rejected: 'modal:project:detail:rejected',
    },
    ImageView: {
        Open: 'modal:image:view:open',
        Rejected: 'modal:image:view:rejected',
    },
    HtmlView: {
        Open: 'modal:html:view:open',
        Rejected: 'modal:html:view:rejected',
    },
    FloorPlan: {
        Open: 'modal:floor:plan:open',
        Rejected: 'modal:floor:plan:rejected',
    },
    EditableFile: {
        Open: 'modal:file:edit:open',
        Confirmed: 'modal:file:edit:confirmed',
        Rejected: 'modal:file:edit:rejected',
    },
    Apartment: {
        Open: 'modal:apartment:open',
        Confirmed: 'modal:apartment:confirmed',
        Rejected: 'modal:apartment:rejected',
    },
    ApartmentFloor: {
        Open: 'modal:apartment:floor:open',
        Confirmed: 'modal:apartment:floor:confirmed',
        Rejected: 'modal:apartment:floor:rejected',
    },
    ApartmentImage: {
        Open: 'modal:apartment:image:open',
        Confirmed: 'modal:apartment:image:confirmed',
        Rejected: 'modal:apartment:image:rejected',
    },
    GalleryItem: {
        Open: 'modal:gallery:item:open',
        Confirmed: 'modal:gallery:item:confirmed',
        Rejected: 'modal:gallery:item:rejected',
    },
    SiteSettingsImage: {
        Open: 'modal:settings:image:open',
        Confirmed: 'modal:settings:image:confirmed',
        Rejected: 'modal:settings:image:rejected',
    },
    SideLeft: {
        Open: 'modal:side:left:open',
        Confirmed: 'modal:side:left:confirmed',
        Rejected: 'modal:side:left:rejected',
    },
    SideRight: {
        Open: 'modal:side:right:open',
        Clear: 'modal:side:right:clear',
        Confirmed: 'modal:side:right:confirmed',
        Rejected: 'modal:side:right:rejected',
    },
    ImageGallery: {
        Open: 'modal:image:gallery:open',
        Next: 'modal:image:gallery:next',
        Previous: 'modal:image:gallery:previous',
        Closed: 'modal:image:gallery:closed'
    }
};

export const EditorEvents = {
    State: 'editor:state',
    Saved: 'editor:saved',
};


export const SubpageEvents = {
    Request: {
        Update: 'subpage:update:request',
        Load: 'subpage:load:request',
    },
    Update: 'subpage:update',
};


export const PopupEvents = {
    Message: {
        Show: 'popup:message:show',
        Remove: 'popup:message:remove',
        Hover: 'popup:message:hover',
        HoverEnd: 'popup:message:hoverend',
        Inf: { Show: 'popup:message:inf:show' },
        Wrn: { Show: 'popup:message:wrn:show' },
        Err: { Show: 'popup:message:err:show' },
    },
};


export const AuthEvents = {
    Request: {
        Login: 'auth:login:request',
    },
    Success: 'auth:login:success',
    Error: 'auth:login:error',
    Ready: 'auth:session:ready',
    Ended: 'auth:session:ended',
};


export const FeedbackEvents = {
    Message: {
        Success: 'feedback:message:success',
    },
    Recall: {
        Success: 'feedback:recall:success',
    },
    Error: 'feedback:recall:error'
};

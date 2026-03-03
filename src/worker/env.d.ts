// augment the Env interface with service variables

declare global {
    interface Env {
        USERS_SERVICE_API_URL: string;
        USERS_SERVICE_API_KEY: string;
    }
}

export {};
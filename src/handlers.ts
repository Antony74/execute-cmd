export type CompleteHandler = (msg: string) => void;
export type Handler = CompleteHandler | 'throw' | 'console' | 'ignore';

export type Handlers = { log?: Handler; warn?: Handler; error?: Handler };

export type CompleteHandlers = {
    log: CompleteHandler;
    warn: CompleteHandler;
    error: CompleteHandler;
};

export const mapHandler = (
    handler: Handler | undefined,
    defaultHandler: CompleteHandler,
    consoleHandler: CompleteHandler,
): CompleteHandler => {
    switch (handler) {
        case undefined:
            return defaultHandler;
        case 'throw':
            return (msg) => {
                throw new Error(msg);
            };
        case 'console':
            return consoleHandler;
        case 'ignore':
            return () => {};
        default:
            return handler;
    }
};

export const mapHandlers = (
    handlers: Handlers | undefined,
    defaultHandlers: CompleteHandlers,
    consoleHandlers: CompleteHandlers,
): CompleteHandlers => {
    return {
        log: mapHandler(
            handlers?.log,
            defaultHandlers.log,
            consoleHandlers.log,
        ),
        warn: mapHandler(
            handlers?.warn,
            defaultHandlers.warn,
            consoleHandlers.warn,
        ),
        error: mapHandler(
            handlers?.error,
            defaultHandlers.error,
            consoleHandlers.error,
        ),
    };
};

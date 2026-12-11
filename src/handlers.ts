/**
 * A function that receives a message produced while running a command.
 *
 * @param msg - The message text (the command line, stderr output, or an error message).
 *
 * @public
 */
export type CompleteHandler = (msg: string) => void;

/**
 * Describes how a message should be handled. Either a custom
 * {@link CompleteHandler} function, or one of the following shorthands:
 *
 * `'throw'`: throw an `Error` with the message.
 *
 * `'console'`: write the message to the matching `console` method.
 *
 * `'ignore'`: discard the message.
 *
 * @public
 */
export type Handler = CompleteHandler | 'throw' | 'console' | 'ignore';

/**
 * A partial set of handlers. Any handler left undefined falls back to its default.
 *
 * @public
 */
export type Handlers = {
    /** Handles informational messages, such as the command being run. */
    log?: Handler;
    /** Handles warnings, such as output written to stderr. */
    warn?: Handler;
    /** Handles errors, such as the command failing to run or exiting with a non-zero code. */
    error?: Handler;
};

/**
 * A full set of handlers, each resolved to a {@link CompleteHandler} function.
 *
 * @public
 */
export type CompleteHandlers = {
    /** Handles informational messages, such as the command being run. */
    log: CompleteHandler;
    /** Handles warnings, such as output written to stderr. */
    warn: CompleteHandler;
    /** Handles errors, such as the command failing to run or exiting with a non-zero code. */
    error: CompleteHandler;
};

/**
 * Resolves a {@link Handler} to a {@link CompleteHandler} function.
 *
 * @param handler - The handler to resolve, or `undefined` to use the default.
 * @param defaultHandler - Returned when `handler` is `undefined`.
 * @param consoleHandler - Returned when `handler` is `'console'`.
 * @returns A function that handles a message as `handler` describes.
 */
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

/**
 * Resolves a partial set of {@link Handlers} to a full set of
 * {@link CompleteHandlers}, applying {@link mapHandler} to each of
 * `log`, `warn` and `error`.
 *
 * @param handlers - The handlers to resolve, or `undefined` to use all the defaults.
 * @param defaultHandlers - Used for each handler that is not given.
 * @param consoleHandlers - Used for each handler given as `'console'`.
 * @returns A full set of handler functions.
 */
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

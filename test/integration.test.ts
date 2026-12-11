import { describe, it, vi, expect } from "vitest";
import { executeCmd } from "../src";

describe(`executeCmd integration`, () => {

    it(`can execute nodejs`, async () => {
        // This is the only integration test.
        // Everything else should be a unit test and mock child_process.exec
        const cmd = `node --version`;
        const log = vi.fn();
        
        const result = await executeCmd(cmd, {
            log,
            warn: 'ignore',
            error: 'throw',
        });

        expect(log).toHaveBeenCalledExactlyOnceWith(cmd);
        expect(result.trim()).toEqual(process.version);
    });

});

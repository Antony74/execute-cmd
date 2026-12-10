import { describe, expect, it } from 'vitest';

import { executeCmd } from '../src/index.js';

describe(`executeCmd`, () => {
    it(`can execute nodejs`, async () => {
        // This is the only integration test.
        // Everything else should be a unit test and mock child_process.exec
        const result = await executeCmd('node --version', {
            log: 'log',
            warn: 'log',
            error: 'throw',
        });
    });
});

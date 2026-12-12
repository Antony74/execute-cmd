// Generates the API documentation from the build output in dist:
// API Extractor writes a model of the API to temp, API Documenter turns it
// into markdown in docs, and then docs/index.md is removed and the package
// page is moved to README.md in the project root.
import fsp from 'node:fs/promises';
import path from 'node:path';

import { executeCmd } from '../src/index';

const main = async () => {
    const docsFolder = 'docs';
    const packagePage = 'execute-cmd.md';
    const readme = 'README.md';

    const homeCrumb = '[Home](./index.md) &gt; ';

    const extractorOutput = await executeCmd('npx api-extractor run --local');
    console.log(extractorOutput);

    const documenterOutput = await executeCmd(
        `npx api-documenter markdown --input-folder temp --output-folder ${docsFolder}`,
    );
    console.log(documenterOutput);

    await fsp.rm(path.join(docsFolder, 'index.md'));

    for (const file of await fsp.readdir(docsFolder)) {
        const fullPath = path.join(docsFolder, file);
        let text = (await fsp.readFile(fullPath, 'utf8')).replace(homeCrumb, '');

        if (file === packagePage) {
            // The README's only breadcrumb would link to itself, so drop it
            text = text
                .replace(`[execute-cmd](./${packagePage})`, '')
                .replace(/^(<!--.*-->\r?\n)(\r?\n)+/, '$1$2')
                .replaceAll('](./', `](./${docsFolder}/`);
        } else {
            text = text.replaceAll(`](./${packagePage})`, `](../${readme})`);
        }

        await fsp.writeFile(fullPath, text);
    }

    await fsp.rename(path.join(docsFolder, packagePage), readme);
};

main();

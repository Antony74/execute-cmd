// Turns API Documenter's output into a README plus per-export pages:
// removes docs/index.md and its breadcrumb links, and moves the package page
// to README.md in the project root.
import { readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const docsFolder = 'docs';
const packagePage = 'execute-cmd.md';
const readme = 'README.md';

const homeCrumb = '[Home](./index.md) &gt; ';

await rm(join(docsFolder, 'index.md'));

for (const file of await readdir(docsFolder)) {
    const path = join(docsFolder, file);
    let text = (await readFile(path, 'utf8')).replace(homeCrumb, '');

    if (file === packagePage) {
        // The README's only breadcrumb would link to itself, so drop it
        text = text
            .replace(`[execute-cmd](./${packagePage})`, '')
            .replace(/^(<!--.*-->\r?\n)(\r?\n)+/, '$1$2')
            .replaceAll('](./', `](./${docsFolder}/`);
    } else {
        text = text.replaceAll(`](./${packagePage})`, `](../${readme})`);
    }

    await writeFile(path, text);
}

await rename(join(docsFolder, packagePage), readme);

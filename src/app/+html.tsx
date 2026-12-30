// The HTML page around the web version (`npx expo export --platform web`): language, title and the text
// shown when the link is shared. It runs in Node while exporting, never in the app or the browser.

import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

const TITLE = 'Creativo · Tunjukkan karyamu, perluas relasimu';
const DESCRIPTION = 'Etalase karya dan jejaring profesional: tunjukkan karyamu, temukan rekan, dan lamar lowongan lewat karya nyata.';

export default function Root({ children }: PropsWithChildren) {
  // Everything Expo adds to the page itself: styles, fonts and, in bodyNodes, the app's JavaScript.
  // Without these the page is only a picture of the first screen (required since SDK 58).
  const { htmlAttributes, bodyAttributes, headNodes, bodyNodes } = useServerDocumentContext();
  return (
    <html {...htmlAttributes} lang="id">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta name="theme-color" content="#FAF9F5" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        {/* Lets the app's own lists scroll instead of the page */}
        <ScrollViewStyleReset />
        {headNodes}
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  );
}

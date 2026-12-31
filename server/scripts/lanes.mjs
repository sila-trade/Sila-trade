// Which lane a test file belongs to, one rule for every runner (scripts/test.mjs, test/clock-setup.ts): a file that
// wipes the test database or connects to Postgres itself is the database lane's; every other is the core lane's.
export const usesDatabase = (text) => /freshDb|from "(\.\.\/)+src\/db\/client"/.test(text);

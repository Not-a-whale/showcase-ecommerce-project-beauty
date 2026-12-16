// TypeORM CLI bootstrap. The data sources import entities that pull in
// @ecommerce/shared-types; tsconfig.migrations.json maps that package to its
// built dist (CommonJS), because the src uses ESM-style ".js" specifiers that
// @swc-node/register can't resolve under require(). Setting the project here
// keeps the npm scripts identical on Windows and POSIX shells.
process.env.SWC_NODE_PROJECT ??= 'tsconfig.migrations.json';
process.env.TS_NODE_PROJECT ??= 'tsconfig.migrations.json';

require('@swc-node/register');
require('tsconfig-paths/register');
require('typeorm/cli');

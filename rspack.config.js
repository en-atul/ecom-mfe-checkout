import pc from 'picocolors';
import { createRequire } from 'module';
import { getConfig } from '@ecom-mfe/rspack-config/config';
import { parseArgs } from '@ecom-mfe/rspack-config/utils';

const moduleUrl = import.meta.url;
const require = createRequire(moduleUrl);
const { dependencies: deps } = require('./package.json');
const port = 3004;
const deployedHostOrigin = process.env.HOST_APP_ORIGIN || 'https://ecom-mfe-host-v2.vercel.app';
const args = parseArgs(process.argv.slice(2));
const mode = args.mode || 'development';
const sharedAliases = {
	'@ecom-mfe/ui': '@ecom-mfe/ui',
	'@ecom-mfe/utils': '@ecom-mfe/utils',
	'@ecom-mfe/ecommerce-core': '@ecom-mfe/ecommerce-core',
	'@ecom-mfe/styles': '@ecom-mfe/styles',
};

const baseFederationConfig = {
	name: 'checkoutApp',
	filename: 'remoteEntry.js',
	exposes: {
		'./CheckoutWidget': './CheckoutWidget.tsx',
	},
	shared: {
		...deps,
		react: { singleton: true, eager: true, requiredVersion: deps.react },
		'react-dom': { singleton: true, eager: true, requiredVersion: deps['react-dom'] },
		'@ecom-mfe/ecommerce-core': {
			singleton: true,
			eager: true,
			requiredVersion: false,
		},
		'@ecom-mfe/ui': { singleton: true, eager: true, requiredVersion: false },
		zustand: { singleton: true, eager: true, requiredVersion: deps.zustand },
	},
};

const federationConfigs = {
	...baseFederationConfig,
	publicPath: mode === 'development' ? `http://localhost:${port}/` : 'auto',
	remotes: {},
	allowedOrigins: mode === 'development' ? ['http://localhost:3000/'] : [`${deployedHostOrigin}/`],
};

console.log(pc.gray(`[${mode === 'development' ? 'Dev' : 'Build'}]: ${pc.magenta(mode)}`));

const config = getConfig({
	baseUrl: moduleUrl,
	federationConfigs,
	aliases: sharedAliases,
	mode,
});

if (mode === 'development') {
	config.devServer = {
		port,
		host: 'localhost',
		hot: true,
		open: false,
		historyApiFallback: true,
		headers: {
			'Access-Control-Allow-Origin': '*',
		},
	};
}

export default config;

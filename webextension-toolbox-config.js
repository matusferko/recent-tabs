// This file is not going through babel transformation.
// So, we write it in vanilla JS
// (But you could use ES2015 features supported by your Node.js version)
const webpack = require('webpack');

module.exports = {
    webpack: (config) => {
        const getEntries = config.entry;

        // The toolbox's EnvironmentPlugin prefers a NODE_ENV inherited from
        // the shell over the build mode, which can bundle React's development
        // build into a production package. Webpack's `mode` already defines
        // process.env.NODE_ENV, so let it be the single source of truth.
        for (const plugin of config.plugins) {
            if (
                plugin instanceof webpack.EnvironmentPlugin ||
                plugin.constructor.name === 'EnvironmentPlugin'
            ) {
                plugin.keys = plugin.keys.filter((key) => key !== 'NODE_ENV');
            }
        }

        config.output.globalObject = 'globalThis';
        config.plugins.push(
            new webpack.DefinePlugin({
                global: 'globalThis',
            }),
        );

        config.entry = async () => {
            const entries = await getEntries();

            return Object.fromEntries(
                Object.entries(entries).filter(([name]) =>
                    name.startsWith('scripts/'),
                ),
            );
        };

        config.module.rules.push({
            test: /\.scss$/,
            use: ['style-loader', 'css-loader', 'sass-loader'],
        });

        return config;
    },
};

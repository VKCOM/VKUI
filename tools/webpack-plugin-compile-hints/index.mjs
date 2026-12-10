function findChunkAssets(compilation, { chunkName, modulePath, entrypoint }) {
  const chunks = entrypoint
    ? (compilation.entrypoints.get(entrypoint)?.chunks ?? [])
    : compilation.chunks;
  return [...chunks]
    .filter((chunk) => {
      if (!chunk.canBeInitial()) {
        return false;
      }
      if (chunkName) {
        return chunk.name === chunkName;
      }
      return [...compilation.chunkGraph.getChunkModulesIterable(chunk)].some((module) =>
        [...(module.modules ?? [module])].some((entry) => {
          const resource = entry.nameForCondition();
          return resource != null && resource.replaceAll('\\', '/').search(modulePath) !== -1;
        }),
      );
    })
    .flatMap((chunk) => [...chunk.files].filter((file) => file.endsWith('.js')));
}

/**
 * Adds V8 compile hints to selected initial JavaScript chunks in Webpack 5.
 * Targets that do not resolve to exactly one JavaScript asset are skipped with a warning.
 * The optional entrypoint restricts the search to that entrypoint's chunks.
 *
 * @param {Array<{ name: string, entrypoint?: string } & ({ chunkName: string } | { modulePath: RegExp })>} targets
 */
export function compileHintsPlugin(targets) {
  const pluginName = 'CompileHintsPlugin';
  return {
    apply(compiler) {
      const { webpack } = compiler;
      compiler.hooks.thisCompilation.tap(pluginName, (compilation) => {
        compilation.hooks.processAssets.tap(
          {
            name: pluginName,
            // Add the hint after minification and before content hashing.
            stage: webpack.Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1,
          },
          () => {
            const assets = new Set();
            for (const target of targets) {
              const matches = findChunkAssets(compilation, target);
              if (matches.length !== 1) {
                const matchDetails = matches.length ? ` (${matches.join(', ')})` : '';
                compilation.warnings.push(
                  new webpack.WebpackError(
                    `Compile hints target "${target.name}" was skipped: expected one initial JS chunk, found ${matches.length}${matchDetails}`,
                  ),
                );
                continue;
              }
              assets.add(matches[0]);
            }

            for (const asset of assets) {
              compilation.updateAsset(
                asset,
                (source) =>
                  new webpack.sources.ConcatSource('//# allFunctionsCalledOnLoad\n', source),
              );
            }
          },
        );
      });
    },
  };
}

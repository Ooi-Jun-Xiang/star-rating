import { Architect } from '@angular-devkit/architect';
import { WorkspaceNodeModulesArchitectHost } from '@angular-devkit/architect/node';
import { workspaces, logging } from '@angular-devkit/core';
import { NodeJsAsyncHost } from '@angular-devkit/core/node';
import path from 'path';
import fs from 'fs';
import type { Plugin, PluginBuild } from 'esbuild';

function getProjectName() {
  const angularJson = JSON.parse(fs.readFileSync('angular.json', 'utf-8'));

  // If no project name provided, use the default project or first project
  const project =
    angularJson.defaultProject || Object.keys(angularJson.projects)[0];
  return project;
}
function getAngularOptions() {
  const angularJson = JSON.parse(fs.readFileSync('angular.json', 'utf-8'));

  // If no project name provided, use the default project or first project
  const project =
    angularJson.defaultProject || Object.keys(angularJson.projects)[0];
  // Try to find outputPath from esbuild target, then build target
  const architect = angularJson.projects[project]?.architect;
  const options = architect?.esbuild?.options || architect?.build?.options;
  return options;
}
// Get outputPath from angular.json dynamically
function getOutputPath(): string {
  const options = getAngularOptions();
  const project = getProjectName();
  const outputPath =
    options?.outputPath || options?.outputPath || `dist/${project}`;

  // Angular 17+ outputs to browser subfolder
  return path.join(outputPath, 'browser');
}

// Create a simple logger
function createLogger(): logging.Logger {
  const logger = new logging.Logger('build-plugin');
  logger.subscribe((entry) => {
    if (entry.level === 'error') {
      console.error(entry.message);
    } else if (entry.level === 'warn') {
      console.warn(entry.message);
    } else {
      console.log(entry.message);
    }
  });
  return logger;
}

async function buildTarget(
  targetString: string,
  overrides: Record<string, any> = {}
) {
  const workspaceRoot = process.cwd();

  const host = workspaces.createWorkspaceHost(new NodeJsAsyncHost());
  const { workspace } = await workspaces.readWorkspace(workspaceRoot, host);

  const architectHost = new WorkspaceNodeModulesArchitectHost(
    workspace,
    workspaceRoot
  );
  const architect = new Architect(architectHost);
  // const logger = createLogger();

  // Parse target string like "project:esbuild:development"
  const [project, target, configuration] = targetString.split(':');

  const run = await architect.scheduleTarget(
    { project, target, configuration },
    overrides
    // { logger }
  );

  const result = await run.result;
  await run.stop();
  return result;
}

export default {
  name: 'build-extra-entry-points',
  setup(build: PluginBuild) {
    console.log('⚙️  Custom esbuild plugin for building extra entry points');

    build.onEnd(async (result) => {
      if (result.errors.length > 0) {
        console.log('❌ Build had errors, skipping extra entry points');
        return;
      }

      const projectName = getProjectName();
      const outdir = getOutputPath();
      const isProd = build.initialOptions.minify ?? false;

      console.log('📦 Project:', projectName);
      console.log('📁 Output directory:', outdir);

      const configuration = isProd ? 'production' : 'development';

      // Define extra entry points to build
      const extraEntryPoints = [
        { name: 'widget', browser: 'src/app/public-widget.ts' },
        { name: 'config', browser: 'src/app/public-config.ts' },
      ];

      for (const entry of extraEntryPoints) {
        const result = await buildTarget(
          `${projectName}:build:${configuration}`,
          {
            // Use object format to avoid /browser subfolder
            outputPath: {
              base: path.join(outdir, entry.name),
              browser: '',
            },
            browser: entry.browser,
            index: false,
            polyfills: [
              ...(getAngularOptions()?.polyfills ?? []),
              '@angular/compiler',
            ],
            assets: [],
            scripts: [],
            plugins: [], // Don't run this plugin again!
            outputHashing: 'none',
            budgets: [],
          }
        );
      }
    });
  },
} as Plugin;

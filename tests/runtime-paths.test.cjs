const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {plinkExecutable, startupMessage} = require('../src/runtime-paths.cjs');
const manifest = require('../package.json');

test('packaged native executable resolves outside ASAR and is explicitly unpacked', () => {
  const resourcesPath = path.resolve('fixture', 'resources');
  const executable = plinkExecutable({isPackaged:true, resourcesPath, sourceRoot:path.join(resourcesPath,'app.asar')});
  assert.equal(executable, path.join(resourcesPath,'app.asar.unpacked','vendor','plink.exe'));
  assert.ok(!executable.includes(`app.asar${path.sep}`));
  assert.ok(manifest.build.asarUnpack.includes('vendor/plink.exe'));
});

test('development uses the pinned project executable without an installed PuTTY fallback', () => {
  const sourceRoot = path.resolve('fixture', 'source');
  assert.equal(plinkExecutable({isPackaged:false,sourceRoot}),path.join(sourceRoot,'vendor','plink.exe'));
});

test('startup errors identify the backend without echoing secrets or command arguments', () => {
  assert.match(startupMessage({code:'ENOENT'},'ssh'),/Plink/);
  assert.match(startupMessage({code:'ENOENT'},'local'),/PowerShell/);
  assert.match(startupMessage({code:'EPERM'},'ssh'),/denegó/);
  assert.match(startupMessage({message:'Cannot find module native-addon'},'ssh'),/módulo/);
  assert.match(startupMessage({message:'CreateProcess failed, error code: 87'},'ssh'),/87/);
  assert.ok(!startupMessage({message:'secret text and command arguments'},'ssh').includes('secret text'));
});

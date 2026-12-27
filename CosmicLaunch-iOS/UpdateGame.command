#!/bin/zsh
set -eu
cd -- "${0:A:h}"
sourceFile="${1:-../CosmicLaunch/Play.html}"
if [[ ! -s "$sourceFile" ]]; then
    echo 'Supply the latest standalone Play.html as the first argument.'
    exit 1
fi
file=$(mktemp ./Game/.new-game.XXXXXX)
trap 'rm -f "$file"' EXIT
cp "$sourceFile" "$file"
if ! grep -qi 'Cosmic Launch' "$file" || ! grep -qi '</html>' "$file" || ! cmp -s "$file" "$sourceFile"; then
    echo "Incomplete or changing game file. Wait until the build finishes."
    exit 1
fi
if cmp -s "$file" Game/Play.html; then
    echo 'Already up to date.'
else
    mv -f "$file" Game/Play.html
    echo 'Game updated. Press Run in Xcode to deploy.'
fi
shasum -a 256 Game/Play.html

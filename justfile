default:
    @just --list

# Install the locked development dependencies
setup:
    bun install --frozen-lockfile

# Push the files npm would publish as a commit on the `package` branch and print its SHA, which apps install by
package-commit:
    #!/usr/bin/env bash
    set -euo pipefail
    git fetch --quiet origin main
    if [[ -n "$(git status --porcelain)" ]] || ! git merge-base --is-ancestor HEAD origin/main; then
        echo "package-commit: commit the change and push it to main first" >&2
        exit 1
    fi
    bun run build >&2
    git_dir="$(git rev-parse --absolute-git-dir)"
    scratch="$(mktemp -d)"
    trap 'rm -rf "$scratch"' EXIT
    mkdir "$scratch/files"
    npm pack --silent --ignore-scripts --pack-destination "$scratch" >/dev/null
    tar -xzf "$scratch"/*.tgz -C "$scratch/files" --strip-components=1
    export GIT_INDEX_FILE="$scratch/index"
    git -C "$scratch/files" --git-dir="$git_dir" --work-tree=. add --all --force .
    tree="$(git write-tree)"
    unset GIT_INDEX_FILE
    parent="$(git ls-remote origin refs/heads/package | cut -f1)"
    if [[ -n "$parent" ]]; then
        git fetch --quiet origin package
        if [[ "$(git rev-parse "$parent^{tree}")" == "$tree" ]]; then
            echo "$parent"
            exit 0
        fi
    fi
    message="$(jq -r .version package.json) from $(git rev-parse HEAD)"
    commit="$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "$message")"
    git push --quiet origin "$commit:refs/heads/package"
    echo "$commit"

# Remove ignored, reinstallable outputs and expired scratch files
clean:
    #!/bin/sh
    set -eu
    git config --no-includes --file .cleanup --list >/dev/null
    targets=$(git config --no-includes --file .cleanup --get-all clean.path) || test "$?" -eq 1
    printf '%s\n' "$targets" | while IFS= read -r target; do
        case "$target" in
            '') continue ;;
            /*|../*|*/../*|*/..|..|.|./*|*/./*) exit 1 ;;
            */) [ -d "$target" ] && [ ! -L "${target%/}" ] || continue ;;
            *) [ -f "$target" ] && [ ! -L "$target" ] || continue ;;
        esac
        git --literal-pathspecs clean -fdX -- "$target"
    done
    if [ -d .tmp ] && [ ! -L .tmp ] && git check-ignore -q -- .tmp/; then
        find .tmp -xdev -mindepth 1 -maxdepth 1 -type f -mtime +0 -ctime +0 \
            -exec git --literal-pathspecs clean -fX -- {} +
    fi

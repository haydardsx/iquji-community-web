# Historical privacy audit

At the v0.4.2 baseline (1f4fef93), a non-neutral test fixture in component/src/tag.test.tsx was present in 8 of the 24 commit trees reachable from HEAD and 18 of the 41 commit trees reachable from all local refs. These counts overlap. The audit counted snapshots containing the fixture, not unique introductions.

The current test uses fictional text. Existing commits and tags are preserved and still contain historical material. Review that exposure separately before distributing a full historical clone. The public tree and package gates examine new content independently. Trusted maintainers can pass a private, external terms file to the guard for additional matching. Keep that file and matches out of pull request jobs, source files and logs.

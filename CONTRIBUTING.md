# Contributing to Helfy

Use fictional tasks only. Keep both language versions accessible. Do not send list entries or calendar data to a server. Contributions use the [MIT license](LICENSE).

## First pull request

[Try a mobile test](https://github.com/yelgoo/Helfy/issues/1) · [Example contribution](https://github.com/yelgoo/Helfy/pull/5)

1. Check the issue for existing work. Describe a small change in English or German.
2. Fork the repository, create a branch and reproduce the problem. Open list.html or plan.html directly. The pairs in de/ use the same JavaScript.
3. Make one focused change. Check mobile width and keyboard navigation. For browser tests use a Python virtual environment and run:

    ```sh
    python -m pip install playwright
    python -m playwright install chromium
    python test.py
    python browser_test.py
    ```

4. Open a pull request linking the issue. Include the steps you tested and what remains uncertain. Remove personal data from examples and check commit attribution before pushing.

Prefer testing? [Leave one observation](https://github.com/yelgoo/Helfy/issues/1) using a made-up example. GitHub comments are public.

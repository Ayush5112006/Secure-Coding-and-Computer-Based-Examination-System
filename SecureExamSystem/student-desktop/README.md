# Student desktop

Dhruv owns the Flutter and Dart application for Windows.

Keep navigation, networking, themes and utilities in `lib/core/`. Group screens and behavior by exam workflow in `lib/features/`. Reserve top-level models, services, providers and widgets for reuse across features.

Plan for Monaco Editor assets in `assets/monaco/`, WebView2 and native Windows integration in `windows/`, packaging in `installer/` and Flutter tests in `test/`.

Phase 0 contains no Flutter runner. During setup, map the public endpoints in `.env.example` to the chosen Dart build configuration. Never bundle service keys.

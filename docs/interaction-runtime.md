# Umbral interaction runtime

Use the factory version containing arananet/anvil-factory#79. Create a new
execution branch from the updated main branch. Existing run branches retain
their previous settings.

Before any gateway call the workflow installs Python Chromium and Pillow,
then exercises both breakpoints on a temporary fixture. It also checks that
the Astra wrapper saves reviewer responses for independent validation.
Run locally with the factory checkout on PYTHONPATH and Chromium installed
using `python tests/interaction_runtime.py`.

The test writer supplies the journey and exact outcome labels. Keep the
numeric current / total in #objective-count visible after entry, including
failure, recovery and completion. It must agree with window.__umbral.
The fixture checks runtime readiness only. Real builds must still prove
the filed game objective using normal controls.

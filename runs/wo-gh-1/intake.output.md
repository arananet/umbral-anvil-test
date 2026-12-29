astra wrapper: unhandled exception in station intake:
Traceback (most recent call last):
  File "/home/runner/work/umbral-anvil-test/umbral-anvil-test/tools/astra_station.py", line 337, in main
    finish_meter(env["ANVIL_SESSION"])
  File "/home/runner/work/umbral-anvil-test/umbral-anvil-test/tools/astra_station.py", line 233, in finish_meter
    raise ValueError(stop or "Missing provider usage")
ValueError: Authoritative input count unavailable (/responses/input_tokens HTTP 400 code 7000 no route, minimal count also failed: /responses/input_tokens HTTP 400 code 7000 no route). No generation dispatched.

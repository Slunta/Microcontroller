'use strict';

const STUDY_CHAPTERS = [
  {
    id: 'basics', group: 'Hardware foundations', title: 'MCU architecture and boot',
    description: 'Explain what lives on the chip and trace how the RP2040 reaches your application.',
    source: '01 Basics · slides 2–5, 9–26, 28',
    body: `
      <h3>CPU, memory, peripherals and the board</h3>
      <p>A microcontroller combines a CPU, memory and peripherals in an integrated system for controlling hardware. A general-purpose microprocessor system typically relies more heavily on external RAM, storage and supporting chips. Integration is a design trade-off, and an MCU can still use external memory. The <strong>RP2040 is the chip</strong>. The <strong>Pico is a board</strong> that adds support hardware, including an external QSPI flash chip, regulator and crystal.</p>
      <dl class="guide-facts"><div><dt>ROM and flash</dt><dd>Both are nonvolatile. Internal ROM contains fixed startup code. The external flash stores firmware and is reprogrammable.</dd></div><div><dt>SRAM</dt><dd>Volatile working memory for things such as stacks, variables and sample buffers. The RP2040 has 264 KiB of SRAM.</dd></div><div><dt>Memory map</dt><dd>Addresses select memory or hardware registers. A register may control a peripheral, report status or move data through a FIFO. A memory-mapped peripheral is still hardware.</dd></div><div><dt>Clock sources</dt><dd>An internal oscillator supports startup. A crystal provides a more stable reference. PLLs derive clock frequencies for the CPU and peripheral domains, so a 12 MHz crystal does not imply a 12 MHz CPU or USB clock.</dd></div></dl>
      <h3>Trace a cold boot</h3>
      <ol class="guide-flow" aria-label="RP2040 boot sequence"><li>Reset</li><li>Core 0, internal ROM</li><li>Second stage from external flash</li><li>Flash configured for XIP</li><li>Runtime initialization and application</li></ol>
      <p>The ROM can also enter USB bootloader mode, for example when BOOTSEL is held during reset. During ordinary flash boot the second-stage code is copied into SRAM and executed. It configures <strong>execute in place (XIP)</strong> so the processor can fetch application instructions from mapped flash. Initialized writable data and stacks live in SRAM. The Pico SDK supplies startup and hardware support. A cross-compiler builds target firmware on a different architecture, the linker assigns addresses and resolves references, and a debugger or the USB bootloader can load firmware.</p>
      <aside class="guide-callout"><strong>Exam distinction</strong> Where the first instruction runs, where firmware is stored, and where the application normally executes are three separate questions.</aside>`,
    checks: [
      ['Would removing the external flash also remove the RP2040 USB bootloader?', 'No. The USB bootloader is in internal ROM. Ordinary flash boot would lose its firmware source.'],
      ['Why can the Pico use a 12 MHz crystal and a 48 MHz USB clock?', 'The crystal provides a reference. A PLL and clock dividers produce the USB clock independently of the CPU clock.']
    ]
  },
  {
    id: 'gpio', group: 'Hardware foundations', title: 'GPIO, pads and switches',
    description: 'Follow signals through SIO, the function mux and the electrical pad.',
    source: '02 GPIO · slides 7–18, 23–26',
    body: `
      <h3>Separate electrical settings, routing and value</h3>
      <ol class="guide-flow" aria-label="GPIO output path"><li>SIO data and output enable</li><li>IO_BANK0 function mux and overrides</li><li>Pad output driver</li><li>Physical pin</li></ol>
      <p><strong>SIO</strong> means Single-cycle I/O. For output, the mux selects which peripheral supplies data and output enable, such as SIO, PWM, or PIO. The pad driver then drives the pin if output is enabled. For input, the pad's input buffer senses the pin voltage and routes a digital value toward the peripheral input path and SIO input readback. Pad controls include input enable, pull resistors, drive strength, slew rate and Schmitt-trigger hysteresis. Configure function selection and direction separately.</p>
      <div class="guide-table"><table><thead><tr><th>Concept</th><th>What happens electrically</th><th>Example</th></tr></thead><tbody>
      <tr><th scope="row">Push-pull</th><td>Actively drives high or low.</td><td>Ordinary LED output with a current-limiting resistor.</td></tr>
      <tr><th scope="row">High impedance (Hi-Z)</th><td>Output driver is disconnected. The pin voltage depends on the circuit.</td><td>A disabled output or an unselected SPI device's transmit line.</td></tr>
      <tr><th scope="row">Open-drain</th><td>Drives low or releases. A pull-up provides high.</td><td>Shared I²C lines, where any participant can pull low.</td></tr>
      <tr><th scope="row">Digital input</th><td>Below the guaranteed low threshold reads low. Above the high threshold reads high. In between, the reading is not guaranteed. The lecture illustrates this with about 0.8 V and 2.0 V as threshold examples for 3.3 V operation.</td><td>Read a switch with a defined idle state. Hysteresis helps with noisy transitions.</td></tr>
      </tbody></table></div>
      <h3>Draw and explain a switch input</h3>
      <p>For an <strong>active-low</strong> button, connect a pull-up from GPIO to the logic supply and a switch from GPIO to ground. Select SIO, enable the input buffer and leave output disabled. Open reads 1. Closed reads 0 and the resistor limits current. For an active-high button, use a pull-down to ground and a switch to the logic supply. Mechanical bounce can create several edges from one press. Debounce by accepting a stable level after a delay or by filtering in hardware.</p>
      <p>Masking isolates a bit. Setting uses OR with the mask, clearing uses AND with the inverse mask, and toggling uses XOR. Atomic set/clear/XOR facilities avoid the lost-update risk of read–modify–write on supported registers. Always distinguish pin logic level from the physical voltage at the pin.</p>`,
    checks: [
      ['A button to ground reads randomly when open. What is missing?', 'A pull-up to provide a defined logic 1 when the switch releases the input. Verify the input buffer is enabled and the MCU is not driving the pin.'],
      ['Two outputs are tied together and one drives high while the other drives low. Explain the problem.', 'Push-pull contention can create excessive current. A bus designed for shared SDA instead lets devices release the line or actively sink it with open-drain drivers.']
    ]
  },
  {
    id: 'pio', group: 'Hardware foundations', title: 'Programmable I/O',
    description: 'Recognize when a small hardware state machine is preferable to CPU bit-banging.',
    source: '03 PIO · slides 6–13, 18–20',
    body: `
      <h3>Hardware that executes short I/O programs</h3>
      <p>PIO stands for <strong>Programmable Input/Output</strong>. The RP2040 has two PIO blocks with four state machines each. Each block has 32 shared instruction slots. Its state machines have their own program counter, clock divider and internal registers, including X and Y scratch registers and input/output shift registers. Multiple machines can execute the same loaded instruction sequence with different pin mappings or entry points, subject to the block's shared instruction capacity. Treat the slide shorthand about one program per block as an illustration of sharing, since distinct instruction sequences can coexist if they fit.</p>
      <ol class="guide-flow" aria-label="PIO data path"><li>CPU or DMA</li><li>TX FIFO</li><li>Output shift register</li><li>GPIO wires</li><li>Input shift register</li><li>RX FIFO to CPU or DMA</li></ol>
      <p>The CPU configures GPIO, loads PIO instructions at runtime, starts the state machine and exchanges data through FIFOs. A state machine can wait for pin levels or events, shift bits, drive pins at deterministic cycle boundaries, and signal an interrupt. Dedicated timing avoids delays caused by normal CPU activity. A transmitter serializes a parallel word into bits. A receiver samples at the agreed edges and reconstructs it. FIFO underflow or overflow can stall progress or lose data, depending on how the state machine is configured.</p>
      <p>A fixed peripheral is a good starting point for a standard interface. PIO is useful when the interface has custom timing or fixed hardware instances are exhausted. The CPU still handles decisions and data processing. DMA can keep the FIFO fed for long streams.</p>`,
    checks: [
      ['Can four state machines in one block each use the same blink sequence on different pins?', 'Yes. They share instruction memory, while pin mapping, execution state and clock dividers are configured per state machine.'],
      ['Why is PIO a better fit for a timing-critical LED protocol than for filtering a large array of samples?', 'PIO specializes in precise pin changes and shifting small amounts of data. CPU cores are general-purpose and better suited to arithmetic and memory-heavy work.']
    ]
  },
  {
    id: 'adc', group: 'Hardware foundations', title: 'ADC and sampling',
    description: 'Explain the conversion chain, calculate codes and compare flash, SAR and integrating ADCs.',
    source: '04 ADC · slides 6–12, 16–38 · old exam p. 3',
    body: `
      <h3>From voltage to a digital code</h3>
      <ol class="guide-flow" aria-label="Analog to digital conversion chain"><li>Analog sensor voltage</li><li>Anti-alias filter</li><li>Sample and hold</li><li>Quantizer</li><li>Digital code</li></ol>
      <p>Sampling discretizes <strong>time</strong>. Quantization discretizes <strong>amplitude</strong>. An ideal unsigned <em>N</em>-bit ADC has 2<sup>N</sup> codes from 0 to 2<sup>N</sup> − 1. For the lecture's endpoint mapping, the estimated input voltage is <strong>V<sub>in</sub> ≈ CODE × V<sub>ref</sub> / (2<sup>N</sup> − 1)</strong>. An ideal uniform quantizer's bin width is conventionally <strong>V<sub>ref</sub> / 2<sup>N</sup></strong>. These descriptions answer different questions. A code represents an interval, so it cannot uniquely recover a voltage.</p>
      <div class="guide-example"><h4>Worked example · 12-bit conversion</h4><p>At 3.3 V reference, code 2482 gives 2482 × 3.3 / 4095 ≈ <strong>2.00 V</strong>. The ideal bin width is 3.3 / 4096 ≈ 0.806 mV. A higher bit depth creates more codes without raising the highest measurable input voltage.</p></div>
      <h3>How the main architectures work</h3>
      <div class="guide-table"><table><thead><tr><th>Type</th><th>Mechanism</th><th>Trade-off</th></tr></thead><tbody>
      <tr><th scope="row">Flash</th><td>A resistor ladder makes thresholds. Every comparator sees the same input and one threshold. The encoder converts the run of comparator outputs to a binary result.</td><td>Very fast. Comparator count grows as 2<sup>N</sup> − 1.</td></tr>
      <tr><th scope="row">SAR</th><td>Hold the sample. A DAC tries the MSB first. Keep or clear each trial bit using the comparator, then try the next lower bit.</td><td>A roughly binary-search sequence. Compact and efficient for MCUs.</td></tr>
      <tr><th scope="row">Dual-slope integrating</th><td>Integrate the input for a fixed time, then integrate an opposite reference until returning to zero. The return time encodes the input.</td><td>Slower but good at averaging noise, useful in precision meters.</td></tr>
      </tbody></table></div>
      <div class="guide-example"><h4>Draw a 3-bit flash ADC</h4><p>Sketch eight equal ladder resistors from V<sub>ref</sub> to ground and label the seven taps kV<sub>ref</sub>/8 for k = 1…7. Wire each tap to one comparator and V<sub>in</sub> to every other comparator input. Feed the seven outputs into a thermometer-to-binary encoder. At 0.68 V<sub>ref</sub>, five thresholds have been crossed, so the encoder gives <strong>101₂</strong>.</p>
      <ol class="guide-flow" aria-label="Flash converter components"><li>V<sub>in</sub> and seven ladder taps</li><li>Seven parallel comparators</li><li>Thermometer-to-binary encoder</li><li>Three-bit output</li></ol></div>
      <div class="guide-example"><h4>Trace a 4-bit SAR conversion</h4><p>For an input equivalent to 11.4 ideal LSBs, try 1000₂ (8), 1100₂ (12), 1010₂ (10), then 1011₂ (11). Keep 8, reject 12, keep 10, and keep 11. The result is 1011₂. The comparator makes one decision per trial bit.</p></div>
      <h3>RP2040 details and practical limits</h3>
      <p>The chip has one 12-bit SAR converter selected by a multiplexer. The chip supports four external ADC channels on GPIO26–29 plus an internal temperature sensor. The original Pico exposes three analog inputs on its header and uses GPIO29 for VSYS sensing. The ADC path is parallel to the digital GPIO path. Configure a pin for analog measurement appropriately. The converter needs 96 cycles at 48 MHz, so the maximum aggregate rate is <strong>500 ksample/s</strong> (2 µs per conversion). Multiplexed inputs are sampled in sequence and share the total rate. Reference noise, source settling and ADC nonlinearity reduce effective accuracy and ENOB.</p>
      <p>For a band-limited input, choose f<sub>s</sub> &gt; 2f<sub>max</sub> for ideal reconstruction. Frequencies above the Nyquist frequency can appear as lower frequencies. An analog low-pass filter before sampling reduces that risk. More resolution cannot undo aliasing once it occurs.</p>`,
    checks: [
      ['What changes when an ideal 10-bit ADC is replaced by a 12-bit ADC at the same reference and rate?', 'The code count rises from 1024 to 4096 and the ideal LSB is one quarter as large. The voltage range and aliasing threshold stay the same.'],
      ['An input has a 7 kHz tone sampled at 10 ksample/s. Where can it appear?', 'At 3 kHz, because 7 kHz folds around the 5 kHz Nyquist frequency. Filtering or a sufficiently higher sample rate is needed.'],
      ['Two channels alternate at 100 ksample/s total. Are readings simultaneous?', 'No. The mux selects one at a time, so each channel gets 50 ksample/s and samples are staggered.']
    ]
  },
  {
    id: 'dma', group: 'Timing and concurrency', title: 'DMA, interrupts and buffering',
    description: 'Trace a continuous stream and identify the correct role for DMA, IRQs and the CPU.',
    source: '05 DMA · slides 6–15, 17–26 · old exam p. 4',
    body: `
      <h3>Move data without CPU copying</h3>
      <p><strong>Direct Memory Access</strong> is a bus master on the RP2040 bus fabric. There is one controller with 12 channels. The CPU configures a channel's source and destination addresses, transfer size (8, 16, or 32 bits), count, address increments, and pacing request. A channel can move data between memory and peripherals or between memory locations. Computation still belongs on the CPU or a suitable processing peripheral. DMA shares bus bandwidth with the cores and can contend for access.</p>
      <ol class="guide-flow" aria-label="ADC capture data path"><li>ADC converts</li><li>ADC RX FIFO</li><li>DREQ paces DMA</li><li>DMA writes RAM</li><li>CPU processes a complete buffer</li></ol>
      <p>For capture, keep the FIFO read address fixed and increment the RAM destination. The ADC's <strong>DREQ</strong> indicates that a transfer can be made according to the FIFO threshold. A short FIFO covers brief timing gaps but can overflow if nothing drains it. A DMA completion <strong>IRQ</strong> notifies the CPU about the completed block. DREQ and IRQ serve different purposes.</p>
      <h3>Interrupts and double buffering</h3>
      <p>A peripheral raises an interrupt request. The interrupt controller checks enable and eligibility, and the CPU saves enough context to execute the ISR selected by its vector table. The ISR acknowledges or clears the relevant source as required and returns. A higher-priority eligible interrupt may preempt it. The ISR is ordinary CPU-executed code in memory. Keep it short and defer printing or expensive processing.</p>
      <div class="guide-table"><table><thead><tr><th>Interval</th><th>DMA writes</th><th>CPU reads</th></tr></thead><tbody>
      <tr><th scope="row">First block</th><td>A</td><td>Waiting for a full block</td></tr>
      <tr><th scope="row">After A completes</th><td>B</td><td>A</td></tr>
      <tr><th scope="row">After B completes</th><td>A</td><td>B</td></tr>
      </tbody></table></div>
      <p>Switch ownership only after completion. Chained DMA channels or a prompt interrupt-driven rearm can keep capture running while the CPU processes a previous block. At 20 ksample/s and 1000 samples per buffer, each block fills in <strong>50 ms</strong>. In steady state the CPU must release the completed buffer before DMA needs to reuse it. Double buffering buys time and prevents simultaneous use of the same block if ownership is respected.</p>`,
    checks: [
      ['Why is DMA preferable to an interrupt for every ADC sample?', 'DMA handles steady, DREQ-paced transfers and can interrupt only once per block. An ISR per sample adds repeated CPU and context overhead.'],
      ['If each buffer fills in 50 ms but processing takes 65 ms per block, can two buffers sustain capture indefinitely?', 'No. The consumer is slower than the producer. Backlog will cause overwritten or dropped data unless rate or processing changes.'],
      ['What goes wrong if DMA increments the ADC FIFO address?', 'After the first read it moves off the FIFO register. Keep the peripheral register address fixed and increment only the RAM destination.']
    ]
  },
  {
    id: 'timers', group: 'Timing and concurrency', title: 'Timers, watchdog and RTC',
    description: 'Choose between monotonic timing, repeating callbacks, recovery and calendar alarms.',
    source: '06 Timers · slides 6–12, 14–22 · old exam p. 6',
    body: `
      <div class="guide-table"><table><thead><tr><th>Block</th><th>Key facts</th><th>Use it for</th></tr></thead><tbody>
      <tr><th scope="row">General-purpose timer</th><td>One 64-bit monotonically increasing counter at 1 µs per tick. Four independent hardware alarms compare the low 32 bits. Each has an IRQ.</td><td>Elapsed time, timestamps and deadlines.</td></tr>
      <tr><th scope="row">Watchdog</th><td>Separate countdown. Healthy software refreshes it before expiry. Timeout can reset the MCU.</td><td>Recovering from a hang or stalled application.</td></tr>
      <tr><th scope="row">RTC</th><td>Separate calendar-oriented clock with fields such as date and time and support for an alarm.</td><td>Calendar time or a human-readable timestamp.</td></tr>
      <tr><th scope="row">PWM slices</th><td>Separate hardware counters with compare levels and selectable clock dividers.</td><td>Generate periodic outputs or measure edges and high time.</td></tr>
      </tbody></table></div>
      <h3>One counter can serve several deadlines</h3>
      <p>A hardware alarm compares a target with the low word of the timer. At 1 µs per tick that low word repeats every 2<sup>32</sup> µs, about 71.6 minutes, while the full counter keeps increasing. A coherent 64-bit read requires handling rollover between the 32-bit halves, for example with a latching read. Software can hold many deadlines in an ordered list, set an alarm for the next one, run its callback and rearm for the following one. This is how multiple software repeating timers can share one alarm. Several callbacks serviced by one core still run serially.</p>
      <p>Scheduling the next time relative to the prior <em>intended deadline</em> maintains cadence when execution takes some time. Scheduling relative to <em>completion</em> adds callback time to the interval. Keep interrupt-context callbacks short and release longer work to the main loop or an RTOS task. Initialize calendar time from a known source and do not assume the RP2040 RTC survives a loss of power.</p>`,
    checks: [
      ['How many independent timer counters are there if the chip has four general-purpose alarm interrupts?', 'One. The four comparators use the same free-running 64-bit timer.'],
      ['A nominal 10 ms job takes 3 ms. What is the start-to-start interval if the next 10 ms wait begins when the job finishes?', '13 ms. Scheduling to the intended periodic deadline gives a 10 ms cadence when the job fits.'],
      ['Which block should reset a product after firmware stops responding?', 'The watchdog. Refresh it only when the parts of the application being monitored are actually healthy.']
    ]
  },
  {
    id: 'concurrency', group: 'Timing and concurrency', title: 'Concurrency and state machines',
    description: 'Compare cooperative, preemptive and parallel approaches, including the limits of each.',
    source: '07 Concurrency · slides 6–29 · 08 RTOS · 13 Multicore · old exam p. 4',
    body: `
      <p><strong>Concurrency</strong> means several activities make progress over time. <strong>Parallelism</strong> means activities really execute simultaneously. In a written answer, state which hardware is executing, what work must be adapted and where the limit comes from.</p>
      <div class="guide-table"><table><thead><tr><th scope="col">Approach</th><th scope="col">How it works</th><th scope="col">Benefits and limits</th></tr></thead><tbody>
      <tr><th scope="row">Cooperative loop or FSM</th><td>Each activity does a short step, remembers its state and returns so the next can run.</td><td>Low overhead and many logical tasks. Long jobs must be split up. One blocking step can stall all activities.</td></tr>
      <tr><th scope="row">Repeating timers or IRQs</th><td>Events invoke short callbacks or ISRs. Longer work can be scheduled in normal context.</td><td>Good for periodic or urgent triggers. Long callbacks can block other work. On one core they are interleaved, with priority limits.</td></tr>
      <tr><th scope="row">Preemptive RTOS</th><td>Scheduler saves and restores task context. A ready higher-priority task can preempt a lower-priority one.</td><td>Many logical tasks can keep their own stacks. Requires synchronization, priority design and stack memory. One running CPU task per core.</td></tr>
      <tr><th scope="row">Two CPU cores</th><td>Run separate instruction streams at the same time and coordinate over shared resources.</td><td>Two CPU-bound jobs can run truly in parallel on RP2040. More than two need interleaving. Shared memory and peripherals require coordination.</td></tr>
      <tr><th scope="row">PIO or DMA offload</th><td>Run pin timing or data transfer in dedicated hardware alongside the CPU.</td><td>Excellent for the supported operations. Neither replaces a CPU for arbitrary computation.</td></tr>
      </tbody></table></div>
      <h3>Finite state machines and display multiplexing</h3>
      <p>An FSM combines a current state, an event or condition, and a transition or action. For a blinking LED, store whether it is ON or OFF and the next transition time. When the deadline arrives, change state and schedule the next transition. The loop can handle other inputs while it waits. Add a separate error state if a timeout needs recovery.</p>
      <p>A seven-segment digit has independently controlled segments. In a typical multiplexed multi-digit module, corresponding segment lines are shared while digit enables select which digit is powered. Disable the previous digit, update the segment pattern, and enable the next digit. Repeat fast enough for a steady appearance. A slow scan causes flicker. Updating segments while the old digit is still enabled causes ghosting. A common-anode design drives segments low to light them when the anode is powered. A common-cathode design drives segments high when the common is grounded.</p>`,
    checks: [
      ['A motor-control deadline must hold while a long CPU calculation runs. Name two plausible designs and their limits.', 'A high-priority RTOS control task can preempt the calculation on one core, subject to execution time and locking. Alternatively dedicate a core to each, then coordinate shared data. For square-wave generation specifically, hardware PWM can remove the ongoing timing work.'],
      ['A five-second blocking wait sits in the main loop. What changes if it is replaced by an FSM deadline?', 'The loop can immediately return to poll or service other jobs. The state transition occurs when the deadline is reached.'],
      ['Why blank a digit before updating the segment lines?', 'The shared lines would otherwise momentarily display the next digit’s pattern on the previously enabled digit.']
    ]
  },
  {
    id: 'rtos', group: 'Timing and concurrency', title: 'FreeRTOS scheduling and synchronization',
    description: 'Predict task scheduling, choose synchronization primitives and recognize common failures.',
    source: '08 RTOS · slides 7–14, 16–29',
    body: `
      <h3>How task switching works</h3>
      <p>FreeRTOS is a small real-time kernel. Real-time design is about predictable response to deadlines. The kernel manages tasks, scheduling and synchronization. Peripheral drivers and the hardware abstraction layer come from other parts of the system. Each task has a stack and saved context. A <strong>ready</strong> task can run. A <strong>blocked</strong> task waits for an event, data or a timeout. A <strong>suspended</strong> task is explicitly held until resumed.</p>
      <p>On a preemptive single-core configuration, the highest-priority ready task runs. Equal-priority ready tasks can share CPU time if time slicing is enabled. A task may yield or block, and an ISR can make a task ready before the next tick. Higher-priority tasks that never block can starve lower-priority tasks. The design must budget execution time, interrupt latency, memory per task and time spent waiting on locks.</p>
      <div class="guide-table"><table><thead><tr><th>Primitive</th><th>What it represents</th><th>Example</th></tr></thead><tbody>
      <tr><th scope="row">Mutex</th><td>Ownership of an exclusive resource. FreeRTOS mutexes support priority inheritance.</td><td>One task updates a shared display or peripheral at a time.</td></tr>
      <tr><th scope="row">Binary semaphore or notification</th><td>An event or wake-up signal. A binary semaphore can store at most one pending token.</td><td>An interrupt signals that new data is available. Use ISR-safe mechanisms in the ISR.</td></tr>
      <tr><th scope="row">Counting semaphore</th><td>Tracks multiple available resources or pending events up to a limit.</td><td>Count available buffers in a pool.</td></tr>
      <tr><th scope="row">Queue</th><td>Transfers data between producers and consumers with finite capacity.</td><td>Send sensor readings from acquisition to processing.</td></tr>
      </tbody></table></div>
      <p><strong>Priority inversion</strong> occurs when a high-priority task waits for a resource held by a lower-priority task and medium-priority work delays the holder. Priority inheritance can temporarily boost the holder. <strong>Deadlock</strong> is a circular wait, for example two tasks each holding the lock the other needs. Consistent lock order helps avoid it. Multicore scheduling is a separate configuration choice.</p>`,
    checks: [
      ['A producer has a value to hand over and the consumer may be delayed. Which primitive carries the value?', 'A queue. A mutex grants access and a simple semaphore can signal that something happened, but neither directly transfers the sample value.'],
      ['An ISR wakes a higher-priority task while a low-priority task is running. Must the system wait for the next tick?', 'No. In a preemptive setup, the ISR can request a reschedule so the higher-priority ready task runs after the ISR exits.']
    ]
  },
  {
    id: 'pwm', group: 'Timing and concurrency', title: 'PWM generation and measurement',
    description: 'Draw the count and output on the same axis, then calculate TOP, LEVEL and duty cycle.',
    source: '09 PWM · slides 6–27 · old exam p. 6',
    body: `
      <p><strong>Pulse-width modulation</strong> encodes a value in the fraction of time a digital output is active. The voltage still switches between logic LOW and logic HIGH, approximately 0 and V<sub>DDIO</sub> with light loading. If f = 1/T, then duty D = t<sub>high</sub>/T. With ideal 0/V<sub>DDIO</sub> levels the average value over a period is D × V<sub>DDIO</sub>. A suitable load or filter can average the waveform. The pin itself still produces pulses.</p>
      <h3>RP2040 edge-aligned PWM hardware</h3>
      <p>There are eight slices, each with a 16-bit counter and outputs A and B. The counter range is 0–65,535 at maximum TOP. Each channel has its own compare <strong>LEVEL</strong>, so duties can differ. The channels in one slice share TOP, divider and frequency. Pins mapped to the same channel, such as GP0 and GP16, mirror the same output. For ordinary non-inverted, free-running, edge-aligned output, the output stays high while the count is below LEVEL. The counter counts through TOP, then wraps to zero.</p>
      <dl class="guide-facts"><div><dt>Period and frequency</dt><dd>T = divider × (TOP + 1) / f<sub>sys</sub>. Frequency is 1/T.</dd></div><div><dt>Duty and high time</dt><dd>D = LEVEL / (TOP + 1) in the normal compare range. t<sub>high</sub> = D × T. TOP sets the period count and LEVEL selects the compare point.</dd></div></dl>
      <div class="guide-example"><h4>Worked example · 50 Hz at 75%</h4><p>T = 20 ms, so the signal is high for 15 ms and low for 5 ms. At full counter range, mark TOP = 65,535 and LEVEL = 49,152 (0.75 × 65,536). On paper draw two sawtooth ramps resetting at 20 and 40 ms, with output falling at 15 and 35 ms. In hardware with a 125 MHz system clock, choosing divider 40 and TOP 62,499 gives exactly 50 Hz. Set LEVEL to 46,875 for exactly 75%.</p>
      <figure class="guide-figure">
        <div class="pwm-plot" aria-hidden="true">
          <div class="pwm-labels"><span>TOP</span><span>LEVEL</span><span>0</span></div>
          <div class="pwm-trace counter-trace"><span></span><span></span></div>
          <div class="pwm-labels voltage-labels"><span>V<sub>DDIO</sub></span><span>0 V</span></div>
          <div class="pwm-trace output-trace"><span></span><span></span></div>
          <div class="pwm-axis-label">ms</div>
          <div class="pwm-ticks"><span>0</span><span>15</span><span>20</span><span>35</span><span>40</span></div>
        </div>
        <figcaption>Each ramp rises from zero to TOP. The non-inverted output drops at LEVEL (15 and 35 ms), then rises again when the counter wraps (20 and 40 ms).</figcaption>
      </figure></div>
      <h3>Input measurement and common applications</h3>
      <p>On the slice's B input, count edges over a known gate time to estimate frequency, or count internal ticks while the signal is high to find high time. Over whole input periods, high time divided by measured total time gives duty. The counter does not measure amplitude. Wrap IRQs can extend the count if needed. PWM also dims LEDs and controls loads through suitable driver circuits. A hobby servo commonly uses a frame near 20 ms and encodes angle in <strong>pulse width</strong>, roughly 1–2 ms depending on model, with about 1.5 ms at neutral.</p>`,
    checks: [
      ['Two outputs need 500 Hz and 2 kHz. Can they use channels A and B of one slice?', 'No. They share the counter, TOP and divider. Use different slices or another timing peripheral.'],
      ['A 40 ms gate counts 80 rising edges. What does that measure?', 'Frequency, approximately 80 / 0.04 = 2000 Hz. One rising edge per period is assumed. The count alone gives no amplitude or duty cycle.'],
      ['At a 20 ms servo frame, what duty corresponds to a 1.5 ms neutral pulse?', '7.5%. Servo position follows the pulse duration, so keeping 7.5% while changing frame length also changes the position command.']
    ]
  },
  {
    id: 'uart', group: 'Serial communication', title: 'UART framing and wiring',
    description: 'Decode asynchronous frames, calculate payload throughput and diagnose common link faults.',
    source: '10 UART · slides 6–19 · old exam p. 5',
    body: `
      <p><strong>Universal Asynchronous Receiver/Transmitter</strong> usually connects two endpoints with separate TX and RX signals and a common ground. Cross TX at each endpoint to RX at the other. The two signals permit simultaneous transfer in both directions. There is no shared clock line, so both sides agree on baud rate and framing. Check voltage compatibility. Logic-level UART and RS-232 use different electrical levels.</p>
      <h3>Read the frame in time order</h3>
      <ol class="guide-flow" aria-label="UART frame in transmission order"><li>Idle high</li><li>Start low</li><li>Data, least significant bit first</li><li>Optional parity</li><li>Stop high</li></ol>
      <p>The falling start edge gives the receiver a timing reference. It samples near the center of each bit. In <strong>8N1</strong>, each frame uses one start bit, eight data bits, no parity and one stop bit. Even parity makes the total number of 1s across data and parity even. Parity detects odd numbers of bit flips and cannot correct them. Framing errors can arise from wrong baud or a missing expected HIGH stop bit. An overrun occurs when received data arrives faster than it is drained.</p>
      <div class="guide-example"><h4>Worked example · reverse the data order</h4><p>After the start bit, the wire carries 1 0 1 0 0 1 1 0. Read it LSB first, so the usual MSB-first binary notation is 0110 0101 = <strong>0x65</strong>. With even parity, the parity bit would be 0 (four 1s). At 115,200 baud, continuous 8N1 can deliver at most 115,200 / 10 = <strong>11,520 bytes/s</strong> before gaps or higher-level protocol overhead.</p></div>
      <p>The RP2040 has two UART peripherals with separate 32-entry TX and RX FIFOs. RX entries also carry status metadata. FIFOs absorb short bursts. Hardware RTS/CTS or in-band flow control can help pace the sender. Interrupts or DMA can drain or feed FIFOs without busy polling. Typical uses include a debug terminal and point-to-point communication with a serial module.</p>`,
    checks: [
      ['At 9600 baud, how long is an 8N1 frame with no gap?', 'Ten bit times, about 1.042 ms. The payload limit is 960 bytes/s.'],
      ['Why can a UART receive while sending, and why is it asynchronous?', 'TX and RX are separate paths. Each endpoint has a local timing source and uses the start edge to align sampling instead of receiving a clock signal.'],
      ['Both ends use 8N1 at the same baud, but nothing arrives. What should you check?', 'Check crossed TX and RX wiring, a common ground, matching voltage levels and the GPIO mux. If bytes arrive in bursts and are lost, check FIFO servicing and flow control.']
    ]
  },
  {
    id: 'i2c', group: 'Serial communication', title: 'I²C buses and timing diagrams',
    description: 'Identify START/STOP, decode clocks and addresses, and explain open-drain handover.',
    source: '11 I²C · slides 6–20, 23–35 · old exam p. 5',
    body: `
      <p><strong>Inter-Integrated Circuit</strong> is a synchronous, addressed bus. Multiple devices share <strong>SDA</strong> (bidirectional data) and <strong>SCL</strong> (clock) plus a common ground. Communication is normally half-duplex on SDA. Both signals are open-drain with pull-ups. A participant can sink the line to zero or release it. Zero is dominant, and the bus only returns high when everyone releases it. Pull-up resistance and bus capacitance affect how quickly a released line rises.</p>
      <h3>What each clock means</h3>
      <ul class="guide-list"><li><strong>Idle</strong> · Both lines are high. <strong>START</strong> · SDA falls while SCL is high. <strong>STOP</strong> · SDA rises while SCL is high.</li><li><strong>Clocked fields</strong> · Ordinary data changes while SCL is low and is stable while it is high. The common first byte is seven address bits, MSB first, followed by R/W (0 write, 1 read).</li><li><strong>Ninth clock</strong> · The transmitter releases SDA. The receiver pulls it low for ACK or lets it stay high for NACK. Each data byte also gets a ninth clock. During a read, the controller acknowledges received bytes and usually NACKs the last one.</li><li><strong>Repeated START</strong> · Start another addressed phase without releasing the bus, commonly after writing a sensor register pointer. The device address chooses the chip. Its register pointer selects a location within the chip.</li></ul>
      <div class="guide-example"><h4>Worked example · decode the supplied exam trace</h4><p>Signal 1 is SDA and Signal 2 is SCL. Leave the shaded portion out. Starting after the SDA falling edge with SCL high, sample the unshaded SCL pulses as shown below. Eight bits form the address and direction byte. The ninth is an ACK, not payload. The late SDA rising edge with SCL high is a STOP.</p>
      <div class="guide-table"><table><thead><tr><th scope="col">Clock</th><th scope="col">1</th><th scope="col">2</th><th scope="col">3</th><th scope="col">4</th><th scope="col">5</th><th scope="col">6</th><th scope="col">7</th><th scope="col">8</th><th scope="col">9</th></tr></thead><tbody><tr><th scope="row">Field</th><td>A6</td><td>A5</td><td>A4</td><td>A3</td><td>A2</td><td>A1</td><td>A0</td><td>R/W</td><td>ACK</td></tr><tr><th scope="row">SDA</th><td>1</td><td>1</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td><td>0</td></tr></tbody></table></div>
      <p>Device address 1100000₂ = <strong>0x60</strong>. With the write bit attached, the wire byte is 11000000₂ = <strong>0xC0</strong>. If asked for transmitted information, identify both values and the successful ACK.</p></div>
      <h3>Hardware and failure cases</h3>
      <p>The RP2040 has two I²C controllers, each with TX and RX FIFOs, IRQ and DMA capability. The common modes are 100 kHz, 400 kHz and 1 MHz nominal SCL rates. Longer 10-bit addressing also exists. A device can optionally hold SCL low to delay the next clock (clock stretching). An addressed device must be allowed to release or drive SDA in the right phase. Two devices with the same fixed address can conflict. Use configurable address pins, another I²C instance, or a bus multiplexer. Typical I²C uses include temperature sensors, EEPROMs and low-pin-count board peripherals.</p>`,
    checks: [
      ['Bus shows START, wire byte 0xA5, then a low ninth bit. Interpret it.', 'Address 0x52, read because the low bit is 1, and ACK because the ninth bit is 0. The device becomes the data transmitter.'],
      ['How do you distinguish a repeated START from a data edge?', 'A repeated START is SDA falling while SCL is high during a transaction. Ordinary data changes while SCL is low.'],
      ['SCL stays low longer than expected immediately before a device reply. Give one legitimate cause.', 'Clock stretching. The device can hold SCL low and release it when ready, if the controller supports this behavior.']
    ]
  },
  {
    id: 'spi', group: 'Serial communication', title: 'SPI selection, timing and modes',
    description: 'Read an SPI waveform and explain chip select, full duplex and the four clock modes.',
    source: '12 SPI · slides 6–9, 12–22 · old exam p. 5',
    body: `
      <p><strong>Serial Peripheral Interface</strong> is a synchronous link. It normally uses a clock (SCK), two unidirectional data signals (COPI/MOSI and CIPO/MISO), and an active-low chip select (CS) for each attached peripheral. One controller can share clock and data wires among several peripherals and select one via its CS line. The selected peripheral drives CIPO and unselected peripherals normally release it to high impedance. The two data paths shift simultaneously. A device may ignore one direction in a given exchange.</p>
      <p>SPI defines signal timing and bit transfer conventions. Addressing, command bytes, response timing, ACK behavior and register maps are device-specific. A read still requires the controller to supply clocks, often by transmitting placeholder bits. Confirm frame width, bit order and mode in the peripheral's specifications. SPI is common for fast displays, flash and ADCs. The RP2040 has two hardware SPI instances with TX and RX FIFOs.</p>
      <div class="guide-table"><table><thead><tr><th scope="col">Mode</th><th scope="col">CPOL</th><th scope="col">CPHA</th><th scope="col">Idle SCK</th><th scope="col">Sample edge</th></tr></thead><tbody>
      <tr><th scope="row">0</th><td>0</td><td>0</td><td>Low</td><td>First, rising</td></tr><tr><th scope="row">1</th><td>0</td><td>1</td><td>Low</td><td>Second, falling</td></tr>
      <tr><th scope="row">2</th><td>1</td><td>0</td><td>High</td><td>First, falling</td></tr><tr><th scope="row">3</th><td>1</td><td>1</td><td>High</td><td>Second, rising</td></tr>
      </tbody></table></div>
      <p><strong>CPOL</strong> defines idle polarity. The leading edge leaves the idle level. <strong>CPHA</strong> selects whether sampling is on the leading (0) or trailing (1) edge. Data changes around the other edge. For CPHA 0, the first data bit must already be valid at the first sample edge. Only decode the clocks for the selected peripheral.</p>
      <h3>Compare the three interfaces</h3>
      <div class="guide-table"><table><thead><tr><th scope="col">Interface</th><th scope="col">Typical topology and duplex</th><th scope="col">Timing and selection</th></tr></thead><tbody>
      <tr><th scope="row">UART</th><td>Point-to-point, full duplex with TX and RX</td><td>No clock wire. Start bit aligns the receiver. No built-in device addressing.</td></tr>
      <tr><th scope="row">I²C</th><td>Shared bus, half-duplex data</td><td>SDA and SCL. Address byte selects device. Open-drain, ACK clock.</td></tr>
      <tr><th scope="row">SPI</th><td>Shared bus with per-device CS (or a single point-to-point connection), typically full duplex</td><td>SCK and separate data lines. CS selects device. Sampling edge depends on mode.</td></tr>
      </tbody></table></div>`,
    checks: [
      ['Clock idles high, and valid data is sampled on the first transition. Which mode?', 'Mode 2. CPOL = 1 and CPHA = 0, so the leading falling edge samples the data.'],
      ['Two SPI devices both drive CIPO at opposite levels. What went wrong?', 'Both drivers are active. Check CS selection and that the unselected device releases CIPO. If it cannot, isolate the outputs or use a different bus arrangement.'],
      ['Which interface would you choose for several low-rate sensors with few available pins? What if you need a fast display?', 'I²C is a strong choice for several addressed low-rate sensors on two signals. SPI is common for a fast display if the additional signals are available. Confirm each device supports the interface.']
    ]
  },
  {
    id: 'multicore', group: 'System design', title: 'RP2040 dual-core operation',
    description: 'Explain core 1 startup and reason about shared resources, races and communication.',
    source: '13 Multicore · slides 6–18 · old exam p. 4',
    body: `
      <p>There are two identical Cortex-M0+ cores. Core 0 performs system startup. Core 1 waits for instructions to start. At runtime, the SDK can start core 1 with an arbitrary entry function and its own stack. Both cores execute independently and have their own processor state, NVIC and stack. They access common SRAM, flash, clock infrastructure and peripherals. The stacks occupy distinct regions of shared memory.</p>
      <h3>Mailbox or shared memory</h3>
      <p>The SIO provides two directional inter-core FIFOs, each eight 32-bit entries deep. A write from one core appears at the other core's RX end. A FIFO preserves order and can be used to pass small messages, flags, or buffer identifiers. A full transmit path or empty receive path can make blocking calls wait. Use shared RAM for large blocks and signal carefully when ownership changes. An RTOS may use the inter-core FIFO internally, so follow its platform-specific restrictions.</p>
      <p>Shared resources require synchronization. If both cores read a counter at 10 and each increments its local copy, both can write 11 and lose an update. Use an atomic operation, a hardware-backed lock, an RTOS primitive when appropriate, or single-owner message passing. Disabling interrupts on one core does not stop the other core. Assign peripherals clear ownership when possible. Two cores improve CPU-bound parallelism only if enough work can overlap and shared bus or lock contention stays manageable.</p>`,
    checks: [
      ['Can one core acquire an ADC block while the other analyzes the previous one?', 'Yes. For regular capture, use DMA to fill one buffer while the other core processes the other. Publish completion and ownership explicitly to prevent reading a buffer while it is overwritten.'],
      ['Do two cores guarantee twice the throughput?', 'No. Serial work, synchronization, contention and communication overhead limit scaling.'],
      ['Why does local interrupt masking fail to protect a shared data structure?', 'It prevents eligible interrupts only on that CPU. The other core can still modify the same memory.']
    ]
  },
  {
    id: 'micropython', group: 'System design', title: 'MicroPython and hardware control',
    description: 'Trace the runtime and explain when high-level code can use precise hardware timing.',
    source: '14 MicroPython · slides 6–24',
    body: `
      <p>MicroPython is a Python implementation designed for constrained devices. A native firmware image contains the interpreter/runtime and hardware bindings. It boots on the chip and can execute Python from its filesystem or interactive <strong>REPL</strong> (read, evaluate, print, loop). A program can be changed through the REPL or by updating files without rebuilding the interpreter firmware. The language still uses the RP2040's memory and peripherals.</p>
      <ol class="guide-flow" aria-label="MicroPython execution path"><li>Source text</li><li>Lexer creates tokens</li><li>Parser builds syntax tree</li><li>Compiler emits bytecode</li><li>Virtual machine executes bytecode</li></ol>
      <h3>Choose where timing happens</h3>
      <p>Native firmware compiled on a host runs machine instructions directly. MicroPython typically compiles source into compact bytecode and executes it through its VM. Runtime interpretation and garbage collection can add overhead or timing jitter. Conceptually, a high-level hardware API still configures registers, routes pins and enables peripherals. Hardware PWM, UART, I²C, SPI, timers and PIO can operate with hardware timing after they are configured. Scheduling work in the VM does not provide hard real-time guarantees by itself.</p>
      <p>MicroPython is useful for prototyping, testing sensors interactively and writing higher-level control. Carefully partition timing-critical acquisition or signaling into hardware, with the CPU or VM handling slower control and decisions. Raw register access is possible, but it ties behavior to the hardware and requires the same care as low-level native firmware.</p>`,
    checks: [
      ['How could a MicroPython project output a low-jitter PWM waveform despite VM delays?', 'Configure a PWM slice and let the peripheral generate edges. The VM sets the parameters but does not have to execute once per edge.'],
      ['Does “interpreted Python” mean MicroPython never compiles anything?', 'No. It usually compiles Python source to bytecode, then the native virtual machine interprets that bytecode.'],
      ['What is the difference between flashing MicroPython firmware and changing a Python script on the board?', 'Flashing installs the native runtime and its hardware support. Changing a script updates application code used by that runtime.']
    ]
  }
];

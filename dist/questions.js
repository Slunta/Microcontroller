const QUESTIONS = [
  {
    "id": 1,
    "prompt": "SPI stands for?",
    "options": [
      "Super Performant Interconnect",
      "Serial Peripheral Interconnect",
      "Synchronous Peripheral Interface",
      "Sensor Peripheral Interface",
      "Serial Peripheral Interface"
    ],
    "key": [
      4
    ],
    "topic": "SPI",
    "note": "Practice key. SPI stands for Serial Peripheral Interface. That exact expansion was missing from the original choices."
  },
  {
    "id": 2,
    "prompt": "SPI is…",
    "options": [
      "SPI can receive and transmit at the same time (full duplex)",
      "SPI alternates between receiving and transmitting (half duplex)",
      "SPI uses 8-bit addresses",
      "SPI uses 16-bit addresses",
      "The SPI controller switches between push-pull and tri-state operation on its TX line",
      "The SPI peripheral switches between push-pull and tri-state operation on its TX line",
      "Uses a strictly defined protocol for addressing and data exchange with peripherals"
    ],
    "key": [
      0,
      5
    ],
    "topic": "SPI"
  },
  {
    "id": 3,
    "prompt": "The RP2040 and core startup",
    "options": [
      "Can be configured to boot with one or two cores via the SDK",
      "Always boots with core 0",
      "Always boots with core 1",
      "Can only run the same program on both cores",
      "Can use software at runtime to start an arbitrary function",
      "Can use software at runtime to start the second core with a fixed function specified at compile/link time"
    ],
    "key": [
      1,
      4
    ],
    "topic": "RP2040"
  },
  {
    "id": 4,
    "prompt": "The RP2040 cores…",
    "options": [
      "Each have their own set of peripherals",
      "Each have their own clock",
      "Each have their own interrupt controller",
      "Each have their own memory (flash and RAM)",
      "Each use their own stack",
      "Each have their own pair of RX and TX FIFOs"
    ],
    "key": [
      2,
      4
    ],
    "topic": "RP2040"
  },
  {
    "id": 5,
    "prompt": "The I²C peripheral…",
    "options": [
      "Allows only one attached sensor or actuator",
      "Allows multiple sensors or actuators to be attached",
      "Allows either multiple sensors or multiple actuators, but never both"
    ],
    "key": [
      1
    ],
    "topic": "I²C"
  },
  {
    "id": 6,
    "prompt": "I²C wiring…",
    "options": [
      "Requires one signal line, excluding ground and supply",
      "Requires two signal lines, excluding ground and supply",
      "Requires three signal lines, excluding ground and supply"
    ],
    "key": [
      1
    ],
    "topic": "I²C"
  },
  {
    "id": 7,
    "prompt": "I²C addressing…",
    "options": [
      "Uses a dedicated signal line to address devices",
      "Sends an address for every byte transmitted",
      "Sends an address for each transaction",
      "Does not require addressing"
    ],
    "key": [
      2
    ],
    "topic": "I²C"
  },
  {
    "id": 8,
    "prompt": "I²C protocol",
    "options": [
      "Addressing uses 9 bits",
      "Addressing uses 8 bits",
      "Addressing uses 7 bits",
      "Uses an R/W bit to indicate read or write",
      "Uses a start bit to indicate the start of a transaction",
      "Uses a stop bit to indicate the start of a transaction",
      "Uses a parity bit for error detection",
      "Uses a parity bit for error correction"
    ],
    "key": [
      2,
      3
    ],
    "topic": "I²C",
    "note": "The source key marks 7-bit addressing and the read/write bit. I²C begins with a START condition, which is a signal transition."
  },
  {
    "id": 9,
    "prompt": "I²C electrical implementation",
    "options": [
      "Uses push-pull outputs",
      "Uses open-pull outputs",
      "Uses open-drain outputs",
      "Uses pull-ups",
      "Uses pull-downs"
    ],
    "key": [
      2,
      3
    ],
    "topic": "I²C"
  },
  {
    "id": 10,
    "prompt": "A single-digit seven-segment display…",
    "options": [
      "Contains at least seven LEDs",
      "Each LED is individually controllable",
      "Only one LED can be active at a time, necessitating fast switching",
      "Only one LED can be controlled at a time, necessitating a buffering controller"
    ],
    "key": [
      0,
      1
    ],
    "topic": "Displays"
  },
  {
    "id": 11,
    "prompt": "A multi-digit seven-segment display…",
    "options": [
      "Has multiple individually controllable digits in a single case",
      "Has multiple digits connected in series",
      "Has multiple digits connected in parallel"
    ],
    "key": [
      2
    ],
    "topic": "Displays"
  },
  {
    "id": 12,
    "prompt": "FreeRTOS is or supports…",
    "options": [
      "A minimal run-time operating system",
      "A minimal real-time operating system",
      "A hardware abstraction layer",
      "Process management functionality",
      "Premonition",
      "Preemption",
      "Time slicing",
      "Time sharing"
    ],
    "key": [
      1,
      3,
      5,
      6
    ],
    "topic": "FreeRTOS"
  },
  {
    "id": 13,
    "prompt": "FreeRTOS tasks…",
    "options": [
      "Run on different CPU cores to enable concurrency",
      "Must sleep or yield to pass priority to the scheduler to let other tasks run",
      "Can be interrupted at specific checkpoints",
      "Can be interrupted at arbitrary points in time"
    ],
    "key": [
      3
    ],
    "topic": "FreeRTOS"
  },
  {
    "id": 14,
    "prompt": "Synchronisation primitives…",
    "options": [
      "Allow tasks to communicate with one another",
      "Allow tasks to ensure only one task runs a specific piece of code",
      "Allow tasks to notify others that new data is available"
    ],
    "key": [
      0,
      1,
      2
    ],
    "topic": "FreeRTOS"
  },
  {
    "id": 15,
    "prompt": "UART…",
    "options": [
      "Can only use simplex communication",
      "Can only use half-duplex communication",
      "Can only use half-diplex communication",
      "Can also use full-duplex communication",
      "Can only use full-diplex communication"
    ],
    "key": [
      3
    ],
    "topic": "UART"
  },
  {
    "id": 16,
    "prompt": "UART buffers",
    "options": [
      "Has no internal buffers",
      "Has only an RX FIFO",
      "Has only a TX FIFO",
      "Has both an RX and a TX FIFO",
      "Has a shared RX and TX FIFO"
    ],
    "key": [
      3
    ],
    "topic": "UART"
  },
  {
    "id": 17,
    "prompt": "PWM output",
    "options": [
      "Can measure the frequency of a signal",
      "Modulates information in the amplitude (variable voltage)",
      "Modulates information in the period (variable frequency)",
      "Modulates information in the on/off ratio (variable duty cycle)"
    ],
    "key": [
      3
    ],
    "topic": "PWM"
  },
  {
    "id": 18,
    "prompt": "A servo motor…",
    "options": [
      "Is directly controlled by a PWM signal",
      "Requires a low-pass filter to be controlled by a PWM signal",
      "Responds to a voltage of 0–VDDIO (e.g. 3.3 V)",
      "Responds to a frequency of 40–60 Hz",
      "Responds to an on-time of 40–60 ms"
    ],
    "key": [
      0,
      3
    ],
    "topic": "PWM"
  },
  {
    "id": 19,
    "prompt": "The RP2040 PWM hardware…",
    "options": [
      "Is a single component driving eight independent outputs",
      "Is a single component driving 16 independent outputs",
      "Has eight slices with one output each",
      "Has eight slices with two outputs each",
      "Has 16 slices with one output each",
      "Has 16 slices with two outputs each"
    ],
    "key": [
      3
    ],
    "topic": "PWM"
  },
  {
    "id": 20,
    "prompt": "The timer inside a PWM",
    "options": [
      "Counts from 0 to TOP",
      "Counts from LEVEL to TOP",
      "Counts from 0 to LEVEL",
      "Outputs are set in relation to LEVEL",
      "Outputs are set in relation to TOP",
      "Outputs are set in relation to WRAP"
    ],
    "key": [
      0,
      3
    ],
    "topic": "PWM"
  },
  {
    "id": 21,
    "prompt": "PWM can…",
    "options": [
      "Trigger interrupts",
      "Be used as input to directly measure voltage",
      "Be used as input to directly measure frequency",
      "Be used as input to directly measure on-time",
      "Be used as input to directly measure off-time"
    ],
    "key": [
      0,
      2,
      3
    ],
    "topic": "PWM"
  },
  {
    "id": 22,
    "prompt": "Which general-purpose timer hardware does the RP2040 have?",
    "options": [
      "Three 64-bit timers",
      "Two 64-bit timers",
      "One 64-bit timer",
      "Three 32-bit timers",
      "Two 32-bit timers",
      "One 32-bit timer"
    ],
    "key": [
      2
    ],
    "topic": "Timers"
  },
  {
    "id": 23,
    "prompt": "The RP2040 general-purpose timer has…",
    "options": [
      "A single interrupt each",
      "A shared interrupt",
      "Multiple interrupts"
    ],
    "key": [
      2
    ],
    "topic": "Timers"
  },
  {
    "id": 24,
    "prompt": "Repeating timers…",
    "options": [
      "Allow automatically resetting the hardware timer",
      "Enable one repeating timer per hardware timer",
      "Enable one repeating timer per hardware alarm",
      "Enable multiple repeating timers per hardware timer",
      "Enable multiple repeating timers per hardware alarm"
    ],
    "key": [
      4
    ],
    "topic": "Timers"
  },
  {
    "id": 25,
    "prompt": "The watchdog timer…",
    "options": [
      "Triggers an interrupt on expiration",
      "Resets the device on expiration",
      "Prints a warning on expiration"
    ],
    "key": [
      1
    ],
    "topic": "Timers"
  },
  {
    "id": 26,
    "prompt": "The RTC on the RP2040…",
    "options": [
      "Can be used to accurately schedule tasks",
      "Stores the date persistently across reboots",
      "Provides human-readable time tracking",
      "Includes a calendar to compute the day of the week"
    ],
    "key": [
      2
    ],
    "topic": "Timers"
  },
  {
    "id": 27,
    "prompt": "What are the major drawbacks of a single setup and loop design?",
    "options": [
      "All program logic likely resides in a single convoluted function",
      "Side effects are hard to judge",
      "Memory overhead is large"
    ],
    "key": [
      0,
      1
    ],
    "topic": "Timers"
  },
  {
    "id": 28,
    "prompt": "Repeating timers and finite-state machines",
    "options": [
      "FSMs allow for shorter code in the repeating timer callback or ISR",
      "FSMs allow for easier error handling",
      "Repeating timers require an FSM",
      "Allow for execution of multiple callbacks in parallel"
    ],
    "key": [
      0,
      1
    ],
    "topic": "Timers"
  },
  {
    "id": 29,
    "prompt": "Why are analog signals needed here?",
    "options": [
      "To mitigate the undefined region on inputs",
      "To measure voltages between 0 and 1 V",
      "To measure arbitrary voltages",
      "To measure voltages between zero and the analog reference voltage",
      "To measure voltages between zero and the chip supply voltage"
    ],
    "key": [
      3
    ],
    "topic": "Analog and ADC"
  },
  {
    "id": 30,
    "prompt": "A potentiometer…",
    "options": [
      "Has a varying resistance",
      "Has a resolution given in bits",
      "Has a variable ratio of resistance",
      "Is not a real component"
    ],
    "key": [
      2
    ],
    "topic": "Analog and ADC"
  },
  {
    "id": 31,
    "prompt": "Which ADC does the RP2040 have?",
    "options": [
      "It has no built-in ADC; the ADC is on the Pico",
      "A built-in flash ADC",
      "A built-in ROM ADC",
      "A built-in SAR ADC",
      "A built-in SAW ADC"
    ],
    "key": [
      3
    ],
    "topic": "Analog and ADC"
  },
  {
    "id": 32,
    "prompt": "The Pico can use…",
    "options": [
      "Any pin as an analog input",
      "Specific pins as analog inputs"
    ],
    "key": [
      1
    ],
    "topic": "Analog and ADC"
  },
  {
    "id": 33,
    "prompt": "The RP2040 ADC has…",
    "options": [
      "One converter per input",
      "One converter for all inputs",
      "Multiple converters for all inputs"
    ],
    "key": [
      1
    ],
    "topic": "Analog and ADC"
  },
  {
    "id": 34,
    "prompt": "The ADC input is…",
    "options": [
      "In parallel with the digital functionality",
      "Replaces the digital functionality on those pins",
      "In series with the digital functionality"
    ],
    "key": [
      0
    ],
    "topic": "Analog and ADC"
  },
  {
    "id": 35,
    "prompt": "What does a typical ADC conversion chain contain?",
    "options": [
      "An analog input signal",
      "A digital input signal",
      "A sequencer",
      "A variable aperture",
      "A sampler",
      "A timer",
      "A discretiser",
      "A digitizer",
      "A quantizer"
    ],
    "key": [
      0,
      4,
      8
    ],
    "topic": "Analog and ADC"
  },
  {
    "id": 36,
    "prompt": "What does the Nyquist–Shannon sampling theorem describe?",
    "options": [
      "The maximum number of samples possible for a signal",
      "The maximum effective number of bits obtainable from a signal",
      "How much antialiasing is needed to reconstruct a signal",
      "How much information is lost when sampling a signal",
      "The sampling rate needed for perfect reconstruction of a band-limited signal"
    ],
    "key": [
      4
    ],
    "topic": "Analog and ADC",
    "note": "Practice key. A band-limited signal can be reconstructed from uniform samples taken at a rate greater than twice its highest frequency. This choice was added."
  },
  {
    "id": 37,
    "prompt": "A 10-bit ADC maps an analog input signal to…",
    "options": [
      "Values between 0 V and 3.3 V, assuming a 3.3 V supply",
      "Values between 0 and 10",
      "Values between 0 and 127",
      "Values between 0 and 4095",
      "A 10-bit floating-point number",
      "Values between 0 and 1023",
      "Values between −127 and 128",
      "Values between 1 and 10"
    ],
    "key": [
      5
    ],
    "topic": "Analog and ADC"
  },
  {
    "id": 38,
    "prompt": "Which ADC types were covered in the lecture?",
    "options": [
      "Differentiating ADC",
      "Successive Attenuation (Register) ADC",
      "ROM ADC",
      "Successive Approximation (Register) ADC",
      "Successful Approximation (Register) ADC",
      "Flash ADC",
      "Integrating ADC",
      "Super Slope ADC"
    ],
    "key": [
      3,
      5,
      6
    ],
    "topic": "Analog and ADC"
  },
  {
    "id": 39,
    "prompt": "On the RP2040, DMA is…",
    "options": [
      "Software that copies data in the background",
      "A feature of the PIOs",
      "Part of the Cortex-M CPUs",
      "Part of the AHB-Lite bus fabric",
      "Attached to the bus fabric"
    ],
    "key": [
      4
    ],
    "topic": "DMA"
  },
  {
    "id": 40,
    "prompt": "The RP2040 DMA hardware…",
    "options": [
      "Has a single DMA controller",
      "Has multiple DMA controllers",
      "Transfers one 32-bit value per clock cycle",
      "Transfers up to 32 bits per clock cycle",
      "Has one channel per controller",
      "Has four channels per controller",
      "Has eight channels per controller",
      "Has 12 channels per controller",
      "Has 16 channels per controller"
    ],
    "key": [
      0,
      3,
      7
    ],
    "topic": "DMA"
  },
  {
    "id": 41,
    "prompt": "How does the ADC interact with DMA in the lecture example?",
    "options": [
      "The ADC pushes values onto a DMA channel",
      "The ADC pushes values into a FIFO",
      "DMA copies samples directly from the ADC",
      "DMA copies samples from the FIFO",
      "DMA copies values into RAM",
      "DMA copies values into flash",
      "DMA copies values into registers"
    ],
    "key": [
      1,
      3,
      4
    ],
    "topic": "DMA"
  },
  {
    "id": 42,
    "prompt": "Interrupts…",
    "options": [
      "Are software that monitors registers or memory for changes",
      "Require a controller in hardware",
      "Require a DMA controller"
    ],
    "key": [
      1
    ],
    "topic": "Interrupts and buffering"
  },
  {
    "id": 43,
    "prompt": "Interrupt service routines…",
    "options": [
      "Are code that runs when an interrupt occurs",
      "Can interact with a peripheral without using the CPU",
      "Are placed in special registers reserved for ISRs",
      "Can be set at compile/link time",
      "Can be set at runtime"
    ],
    "key": [
      0,
      3,
      4
    ],
    "topic": "Interrupts and buffering"
  },
  {
    "id": 44,
    "prompt": "Double buffering…",
    "options": [
      "Solves the issue of small buffers when using DMA",
      "Solves the issue of processing buffers when using DMA",
      "Solves the issue of limited space in an ISR",
      "Solves the issue of limited time in an ISR",
      "Solves the issue of nested interrupts",
      "Makes DMA run faster"
    ],
    "key": [
      1
    ],
    "topic": "Interrupts and buffering"
  },
  {
    "id": 45,
    "prompt": "How can GPIO outputs control the outside world?",
    "options": [
      "Changing the resistance of the pin",
      "Controlling the voltage output of the pin",
      "Changing the current output of the pin",
      "Operating in push-pull mode",
      "Operating in pull-up mode",
      "Operating in pull-down mode",
      "Changing the value based on the variable type",
      "Switching into floating-point mode"
    ],
    "key": [
      1,
      3
    ],
    "topic": "GPIO and SIO"
  },
  {
    "id": 46,
    "prompt": "How can digital GPIO inputs sense the outside world?",
    "options": [
      "Monitor the voltage applied to the pin",
      "Monitor current flowing through the pin",
      "Monitor the resistance attached to the pin",
      "Read any nonzero signal as 1",
      "Read any signal below half the maximum as 0",
      "Read a signal at the maximum as 1"
    ],
    "key": [
      0,
      5
    ],
    "topic": "GPIO and SIO"
  },
  {
    "id": 47,
    "prompt": "When using a switch as a GPIO input, what should we do?",
    "options": [
      "Connect the two terminals of an ordinary two-terminal switch directly across ground and supply",
      "Leave one switch terminal unconnected",
      "Connect at least two terminals to GPIO pins to form a circuit",
      "Set the input to Boolean mode to keep it from floating",
      "Connect the input to a defined level through a pull-up or pull-down and use the switch to connect it to the opposite rail"
    ],
    "key": [
      4
    ],
    "topic": "GPIO and SIO",
    "note": "Practice key. A pull resistor defines the GPIO state while the switch is open. The switch drives the input to the opposite logic level when closed. This choice was added."
  },
  {
    "id": 48,
    "prompt": "What does SIO stand for on the RP2040?",
    "options": [
      "Serial Input Output",
      "Single-cycle Input Output",
      "Special Input Output"
    ],
    "key": [
      1
    ],
    "topic": "GPIO and SIO"
  },
  {
    "id": 49,
    "prompt": "Which statements about registers apply?",
    "options": [
      "GPIO registers are addressed by name to speed up execution",
      "Registers can be mapped into our address space via SDK functions",
      "Some registers have special atomic set and clear variants",
      "Some registers have special atomic NOR variants",
      "The RP2040 has no registers because everything is memory mapped"
    ],
    "key": [
      2
    ],
    "topic": "Registers and PIO"
  },
  {
    "id": 50,
    "prompt": "What does PIO stand for?",
    "options": [
      "Parallel Input Output",
      "Peripheral Input Output",
      "Programmable Input Output"
    ],
    "key": [
      2
    ],
    "topic": "Registers and PIO"
  },
  {
    "id": 51,
    "prompt": "The PIO is or can…",
    "options": [
      "A set of smaller ARM cores",
      "A set of smaller RISC-V cores",
      "A set of smaller 8051 cores",
      "Capable of running tiny programs",
      "A dual-core CPU",
      "Has multiple cores sharing the same input and output registers",
      "Is connected to the CPU via FIFOs",
      "Is connected to the CPUs via I²C"
    ],
    "key": [
      3,
      6
    ],
    "topic": "Registers and PIO"
  },
  {
    "id": 52,
    "prompt": "The program in the PIO is…",
    "options": [
      "Compiled along with the main program",
      "Compiled at runtime",
      "Loaded into memory during compile time",
      "Loaded during runtime",
      "Shared across all PIO blocks",
      "Shared across all state machines"
    ],
    "key": [
      0,
      3
    ],
    "topic": "Registers and PIO"
  },
  {
    "id": 53,
    "prompt": "Microcontrollers are or can…",
    "options": [
      "Tiny devices embedded into everyday objects",
      "Typically inexpensive",
      "Always include everything needed on one chip",
      "Bridge hardware and software",
      "Can run operating systems",
      "Must be programmed in low-level languages"
    ],
    "key": [
      0,
      1,
      3,
      4
    ],
    "topic": "Microcontroller basics"
  },
  {
    "id": 54,
    "prompt": "The RP2040 MCU…",
    "options": [
      "Boots directly from flash",
      "Loads the entire program from flash into RAM before running it",
      "Has a USB-capable bootloader",
      "Can be programmed via Spy-Bi-Wire",
      "Sets CPU speed directly from a matching external quartz crystal",
      "Has a second-stage bootloader"
    ],
    "key": [
      2,
      5
    ],
    "topic": "Microcontroller basics"
  },
  {
    "id": 55,
    "prompt": "SDKs and frameworks…",
    "options": [
      "Can handle low-level CPU setup",
      "All Cortex-M MCUs share one SDK",
      "Arduino can let the same program target multiple MCUs",
      "Can run before the user application",
      "Must be called by the user application",
      "May contain libraries the user application needs to configure"
    ],
    "key": [
      0,
      2,
      3,
      5
    ],
    "topic": "Microcontroller basics"
  },
  {
    "id": 56,
    "prompt": "What is electrical or common ground (GND)?",
    "options": [
      "The surface of the earth that belongs to everyone",
      "The third wire in most electrical sockets",
      "Protection against accidental electrocution from metal cases",
      "A reference point for an electrical circuit",
      "A universal constant at the same potential across all circuits"
    ],
    "key": [
      3
    ],
    "topic": "Electronics and registers"
  },
  {
    "id": 57,
    "prompt": "A pull-up resistor…",
    "options": [
      "Limits current to an LED or other load",
      "Is the force you feel doing pull-ups",
      "Is the opposite of a pull-down resistor",
      "Prevents a GPIO input from floating",
      "I don’t know"
    ],
    "key": [
      2,
      3
    ],
    "topic": "Electronics and registers"
  },
  {
    "id": 58,
    "prompt": "Which statements about registers were marked in the session?",
    "options": [
      "A special place in memory inside a CPU",
      "Can be accessed in code by name because they differ from normal memory",
      "Can be accessed by address like normal memory",
      "Can be used to configure peripherals",
      "Can be used to configure memory",
      "Can be used to configure the CPU",
      "Makes a ding at the supermarket",
      "I don’t know"
    ],
    "key": [
      2,
      3
    ],
    "topic": "Electronics and registers"
  },
  {
    "id": 59,
    "prompt": "How do you set only the sixth bit (bit index 5) to 1?",
    "options": [
      "variable |= 5;",
      "variable |= ~5;",
      "variable |= 1<<5;",
      "variable |= ~(1<< 5);",
      "variable &= 1<<5;",
      "variable &= ~(1<<5);",
      "variable &= 5;",
      "variable &= ~5;"
    ],
    "key": [
      2
    ],
    "topic": "Bit manipulation"
  },
  {
    "id": 60,
    "prompt": "How do you clear only the sixth bit (bit index 5)?",
    "options": [
      "variable |= 5;",
      "variable |= ~5;",
      "variable |= 1<<5;",
      "variable |= ~(1<< 5);",
      "variable &= 1<<5;",
      "variable &= ~(1<<5);",
      "variable &= 5;",
      "variable &= ~5;"
    ],
    "key": [
      5
    ],
    "topic": "Bit manipulation"
  }
];

---
layout: article
title: A Subscription-Free Smart Home Security System, Built on Open Source
date: 2026-12-22
category: Interests
permalink: /interests/home-security/
tags:
  - Home Assistant
  - Open Source
  - Networking
  - Home Security
---

# A Subscription-Free Smart Home Security System, Built on Open Source

*Interests · Building things · How-to*

Most smart home security comes with a monthly bill: one for the alarm monitoring, one for the camera clips, one for the garage app, one for remote access. Each one also needs the internet to work. If the internet goes down, or a company changes its plan or shuts down a product, the system gets worse.

I wanted the opposite: a system I own outright, one that keeps working with the internet unplugged, and that costs nothing per month. It turns out you can build the whole thing (network, alarm, sensors, lock, garage, cameras, phone alerts and remote access) from open-source software and one-time hardware purchases.

This is how the pieces fit together, and what I learned putting them together. It's written as a pattern you can copy, not a tour of my house.

<figure class="diagram">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 770 460" role="img" aria-label="Architecture of a subscription-free home security network" font-family="system-ui,-apple-system,'Segoe UI',sans-serif"><title>Architecture of a subscription-free home security network</title><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#64748b"/></marker></defs><rect x="20" y="20" width="150" height="44" rx="10" fill="#f1f5f9" stroke="#475569" stroke-width="1.4"/><text x="95.0" y="47.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Internet</text><rect x="220" y="20" width="150" height="44" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.4"/><text x="295.0" y="47.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Cable modem</text><rect x="420" y="14" width="190" height="56" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.4"/><text x="515.0" y="39.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Router + firewall</text><text x="515.0" y="55.0" text-anchor="middle" font-size="11" fill="#475569">Main · IoT · Guest networks</text><path d="M170 42H218" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><path d="M370 42H418" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="420" y="110" width="190" height="50" rx="10" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.4"/><text x="515.0" y="132.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">PoE switch</text><text x="515.0" y="148.0" text-anchor="middle" font-size="11" fill="#475569">powers access points</text><path d="M515 70V108" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="620" y="110" width="130" height="50" rx="10" fill="#fef3c7" stroke="#b45309" stroke-width="1.4"/><text x="685.0" y="132.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Access point 1</text><text x="685.0" y="148.0" text-anchor="middle" font-size="11" fill="#475569">PoE</text><path d="M610 135H618" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="620" y="190" width="130" height="62" rx="10" fill="#fef3c7" stroke="#b45309" stroke-width="1.4"/><text x="685.0" y="218.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Access point 2</text><text x="685.0" y="234.0" text-anchor="middle" font-size="11" fill="#475569">powerline +</text><text x="685.0" y="248.0" text-anchor="middle" font-size="11" fill="#475569">PoE injector</text><path d="M595 160V221H618" fill="none" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#a)"/><text x="600" y="182" text-anchor="start" font-size="11" fill="#64748b" font-style="italic">powerline</text><rect x="220" y="110" width="170" height="96" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="1.4"/><text x="305.0" y="155.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Home server</text><text x="305.0" y="171.0" text-anchor="middle" font-size="11" fill="#475569">Proxmox → Home</text><text x="305.0" y="185.0" text-anchor="middle" font-size="11" fill="#475569">Assistant VM</text><text x="305.0" y="199.0" text-anchor="middle" font-size="11" fill="#475569">(an old laptop works)</text><path d="M420 140H392" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="20" y="110" width="150" height="50" rx="10" fill="#dcfce7" stroke="#15803d" stroke-width="1.4"/><text x="95.0" y="132.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">NAS</text><text x="95.0" y="148.0" text-anchor="middle" font-size="11" fill="#475569">encrypted backups</text><path d="M220 135H172" fill="none" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 4" marker-end="url(#a)"/><rect x="420" y="200" width="160" height="50" rx="10" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.4"/><text x="500.0" y="222.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Camera recorder</text><text x="500.0" y="238.0" text-anchor="middle" font-size="11" fill="#475569">records locally</text><path d="M480 160V198" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="420" y="290" width="160" height="44" rx="10" fill="#fee2e2" stroke="#b91c1c" stroke-width="1.4"/><text x="500.0" y="317.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">PoE cameras</text><path d="M500 250V288" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="245" y="240" width="145" height="44" rx="10" fill="#ede9fe" stroke="#6d28d9" stroke-width="1.4"/><text x="317.5" y="267.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Zigbee radio (ZHA)</text><rect x="245" y="300" width="145" height="44" rx="10" fill="#ede9fe" stroke="#6d28d9" stroke-width="1.4"/><text x="317.5" y="327.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Thread radio (OTBR)</text><path d="M310 206V238" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><path d="M232 206V312H243" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="20" y="220" width="150" height="74" rx="10" fill="#ede9fe" stroke="#6d28d9" stroke-width="1.4"/><text x="95.0" y="254.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Zigbee mesh</text><text x="95.0" y="270.0" text-anchor="middle" font-size="11" fill="#475569">door/window, motion,</text><text x="95.0" y="284.0" text-anchor="middle" font-size="11" fill="#475569">leak, plugs, siren</text><path d="M245 262H172" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="20" y="312" width="150" height="44" rx="10" fill="#ede9fe" stroke="#6d28d9" stroke-width="1.4"/><text x="95.0" y="339.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Matter lock (Thread)</text><path d="M245 334H172" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="620" y="290" width="130" height="62" rx="10" fill="#fef3c7" stroke="#b45309" stroke-width="1.4"/><text x="685.0" y="318.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">IoT Wi-Fi gear</text><text x="685.0" y="334.0" text-anchor="middle" font-size="11" fill="#475569">garage controller,</text><text x="685.0" y="348.0" text-anchor="middle" font-size="11" fill="#475569">doorbell</text><path d="M685 252V288" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><rect x="20" y="390" width="150" height="50" rx="10" fill="#f1f5f9" stroke="#475569" stroke-width="1.4"/><text x="95.0" y="412.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Your phone</text><text x="95.0" y="428.0" text-anchor="middle" font-size="11" fill="#475569">HA app, Siri, alerts</text><rect x="220" y="390" width="360" height="50" rx="10" fill="#f1f5f9" stroke="#475569" stroke-width="1.4"/><text x="400.0" y="412.0" text-anchor="middle" font-size="13.5" font-weight="600" fill="#0f172a">Tailscale (free, encrypted)</text><text x="400.0" y="428.0" text-anchor="middle" font-size="11" fill="#475569">phone ↔ home server from anywhere</text><path d="M170 415H218" fill="none" stroke="#64748b" stroke-width="1.5" marker-end="url(#a)"/><path d="M560 388V372H405V185H392" fill="none" stroke="#0f766e" stroke-width="1.5" marker-end="url(#a)"/></svg>
<figcaption>The whole system on one page. Everything runs on hardware in the house. The only outside service is Tailscale, a free encrypted tunnel so your phone can reach home from anywhere.</figcaption>
</figure>

## The ground rules

Three rules shaped every decision:

1. **Local first.** Sensors, the alarm, the lock and the garage must work with the internet disconnected. The internet is for alerts and remote access only.
2. **No subscriptions.** Pay once for hardware; the software is free and open source.
3. **Cloud-only gear gets walled off.** If a device only works through its maker's cloud, it lives on an isolated network and never becomes something the alarm depends on.

## Layer 1: The network

Security starts with the network, because every smart device is a small computer you didn't write the software for.

- **A router with a real firewall and VLAN support.** A prosumer gateway or a free firewall OS on a small PC both work (options in the shopping list below).
- **Three Wi-Fi networks:**
  - **Main** for phones and laptops.
  - **IoT** for smart devices, on 2.4 GHz only (many cheap devices can't use 5 GHz) and isolated from Main.
  - **Guest**, internet only, with client isolation.
- **One firewall rule that matters:** the home server may reach into the IoT network, but IoT devices can't reach out to your laptops. If a cheap camera or plug gets compromised, it's stuck in its own room.
- **A PoE switch** powers access points and cameras over the network cable, so there are no power bricks on the ceiling.
- **Can't run a cable to a far room?** A pair of powerline adapters carries the network over the house's electrical wiring, and a small PoE injector at the far end powers an access point there. It isn't as fast as Cat6, but it's plenty for Wi-Fi coverage and it takes ten minutes to set up.

**Lesson:** older IoT devices often won't join a network using WPA3 or "protected management frames." If something refuses to connect, set the IoT network to **WPA2 only** before you blame the device.

## Layer 2: The brain, an old laptop

You don't need new hardware to start. An old laptop is a surprisingly good home server: low power, quiet, and it comes with a built-in battery backup.

- **Proxmox VE** (free, open source) turns it into a small virtualization host.
- **Home Assistant OS** runs as a virtual machine on top. Home Assistant is the open-source hub that everything else plugs into.
- **Fixed IP addresses** for the server and Home Assistant, set in the router, so nothing moves around after a reboot.
- **Backups from day one:** Home Assistant makes a nightly, encrypted backup, keeps a week of copies, and writes them to a NAS share. Save the encryption key in a password manager. A backup you can't decrypt is not a backup.

When the laptop retires, a small mini PC with 16 GB of RAM and a couple of USB ports replaces it, and you restore the latest backup onto it.

## Layer 3: Radios, not Wi-Fi, for sensors

Door, window, motion and leak sensors should not be on Wi-Fi. Wi-Fi drains coin-cell batteries and adds another device to your network. Use the two low-power mesh standards instead:

| Radio | Open-source software | What it's for |
|---|---|---|
| **Zigbee** | ZHA (built into Home Assistant) | Battery sensors: doors, windows, motion, water leaks; smart plugs |
| **Thread** | OpenThread Border Router + Matter Server | Newer Matter devices, such as smart locks |

A USB radio stick for each plugs into the server, on a short USB extension cable to keep it away from the computer's own interference.

**Two things that make the mesh reliable:**

- **Pair the mains-powered smart plugs first.** Every always-powered Zigbee device acts as a repeater, so plugs spread around the house give the battery sensors a strong path back to the radio.
- **Plan your channels.** Zigbee, Thread and 2.4 GHz Wi-Fi share the same airwaves. Put Zigbee and Thread on channels that don't overlap your Wi-Fi channel.

You don't need any brand's hub. The sensors pair directly with Home Assistant.

## Layer 4: Locks and the garage, without the cloud

- **Smart lock:** pick one that supports **Matter over Thread**. It pairs straight to Home Assistant through the Thread radio, with no vendor hub or account, and it keeps working offline.
- **Garage door:** many openers only offer a cloud app, sometimes with a subscription for extra features. A small local controller (ESPHome-based boards such as ratgdo, or a smart relay) wires to the opener and gives Home Assistant local open, close and status. Once it works, unlink the opener from the maker's cloud.
- **Cloud-only devices** (some Wi-Fi locks, doorbells, cameras) still work on the IoT network, but treat them as conveniences, not as parts of the alarm.

## Layer 5: The alarm itself

**Alarmo** is a free, open-source alarm panel for Home Assistant. It turns your sensors into a real alarm system:

- **Modes:**
  - **Away:** every sensor armed.
  - **Home:** doors and windows only.
  - **Night:** doors, windows and the downstairs motion sensor; upstairs stays free so you can walk around.
- **Entry delays only where you actually walk in.** The main doors get a delay so you can disarm; windows and back doors trip instantly.
- **A siren on a smart plug.** A cheap wired siren on a 12V adapter, plugged into a Zigbee smart plug, becomes a loud local siren that Home Assistant switches on.
- **Arming that checks the house first.** When the alarm arms, an automation locks the doors, closes the garage, and tells you about any window still open.

**Automations worth copying:**

- **Auto-arm at bedtime, but only when the house is quiet:** no motion for 15 minutes and the TV off. If you're up late, it waits and checks again every few minutes rather than arming around you.
- **Water leak alerts around the clock**, whether or not the alarm is armed.
- **Garage left open** reminders, and **re-lock** if a door stays unlocked late at night.
- **A daily low-battery check** across every sensor.

## Layer 6: Alerts that actually wake you up

The **Home Assistant companion app** (free, iOS and Android) delivers push notifications. Two details make the difference:

- **Critical alerts** on iPhone for alarms and water leaks. They play a sound even when the phone is on silent or in a Sleep focus.
- **One "notify family" script** that every automation calls. Adding a new phone means editing one script, not twenty automations.

**Lesson:** if test alerts don't arrive, check that the phone isn't in a focus mode that silences the app, then open the app's notification settings once. That re-registers the phone for push.

## Layer 7: Cameras that record at home

Camera subscriptions mostly pay for storing your video in someone else's cloud. Skip that:

- **A PoE camera kit with its own recorder (NVR)** records 24/7 to a local hard drive. Put the recorder on the IoT side, with no internet access, and add it to Home Assistant for person and vehicle events.
- **Frigate** (open source) is the next step up: AI object detection, zones and clips, running on your own server. It's optional, and it's easier once you have a mini PC with some headroom.

Keep separate USB drives for backups, not for round-the-clock video; constant writes wear them out.

## Layer 8: Remote access, for free

To control things away from home, your phone has to reach the server. The paid option is Home Assistant Cloud, which is excellent and funds the project. The free option is **Tailscale**:

1. Install the **Tailscale app on Home Assistant** (from the Add-on store) and sign in. The server gets a private address on your own encrypted network.
2. **Disable key expiry** for the server in the Tailscale admin, or remote access silently stops after 180 days.
3. Install Tailscale on each phone, turn on **VPN On Demand**, and invite family members as users on the free plan.
4. In the Home Assistant app, set the **internal URL** (the home address, used on your home Wi-Fi) and the **external URL** (the Tailscale address, used everywhere else).

Nothing is opened to the internet: no port forwarding and no public address.

### Your phone as the garage remote

Once remote access works, your phone can replace the garage remote, even in a car without built-in garage buttons:

- **Siri:** create Home Assistant scripts for "open garage" and "close garage," then add each to an iPhone Shortcut. Say "Hey Siri, open garage."
- **One-press button:** assign the shortcut to the iPhone Action button, or add it to the Lock Screen.
- **Automatic on arrival:** a Home Assistant zone about 150 m around the house opens the door when you drive in. Make it safe:
  - Only when you've been away at least 10 minutes.
  - Only when the phone reports you're driving.
  - Send an alert with a **Close** button, in case it opens by mistake.
- **Automatic close on departure:** when you drive away with the door open, it closes, unless someone else is home, in which case it asks first.

**Lesson:** phones can't reliably detect a 50-foot boundary. Location boundaries under about 100 m are unreliable, so use a larger zone and let the driving check stop false triggers.

## Shopping list: vendors to consider

Every category below has several good options. All of these work with Home Assistant locally, without a subscription. Check the Home Assistant integrations page for a specific model before you buy.

| What you need | Vendors and options to look at | What to check |
|---|---|---|
| **Router / firewall** | Ubiquiti UniFi, TP-Link Omada, MikroTik; or OPNsense / pfSense on a small fanless PC (Protectli and similar) | VLANs, per-network firewall rules, works without a cloud account |
| **PoE switch** | Ubiquiti UniFi, TP-Link Omada, Netgear | Enough PoE budget for access points and cameras |
| **Wi-Fi access points** | Ubiquiti UniFi, TP-Link Omada, Netgear, GL.iNet | Supports several networks (SSIDs) on separate VLANs |
| **Powerline adapters** (for a far room) | TP-Link, devolo | A pass-through socket; plug straight into the wall, not a power strip |
| **Home server** | An old laptop; used mini PCs (Lenovo ThinkCentre Tiny, Dell OptiPlex Micro, HP EliteDesk Mini); Beelink, GMKtec; Home Assistant Green | 8–16 GB RAM, an SSD, at least two USB ports |
| **Zigbee / Thread radio** | Home Assistant Connect ZBT-2, SONOFF dongles, SMLIGHT (network-attached) | Supported by ZHA or the OpenThread Border Router |
| **Door, window, motion and leak sensors** | Aqara, Third Reality, SONOFF, IKEA, Philips Hue, frient | Zigbee (not Wi-Fi), coin-cell battery life |
| **Smart plugs** (Zigbee repeaters) | Third Reality, IKEA, Innr, SONOFF | Zigbee router support; a power-on state you can set to "off" |
| **Siren** | A wired 12V siren on a smart plug; Zigbee sirens from Heiman or frient | Loud enough (100+ dB) and mains-powered |
| **Smart lock** | Aqara, Yale, Schlage, Nuki, Level | **Matter over Thread** for local control without a hub |
| **Garage door controller** | ratgdo (ESPHome), Konnected, Shelly or Meross relays | Local control and door-position sensing |
| **Cameras and recorder** | Reolink, Amcrest, Lorex, Hikvision, Ubiquiti UniFi Protect | PoE, RTSP or ONVIF streams, local recording to a drive, no cloud plan required |
| **Video doorbell** | Reolink, Amcrest, Ubiquiti UniFi Protect | Local streaming and a Home Assistant integration |
| **Backups and storage** | UGREEN, Synology, QNAP, or TrueNAS on your own hardware | SMB shares for Home Assistant backups |
| **UPS (battery backup)** | CyberPower, APC | Enough runtime for the router, switch and server |
| **Remote access** | Tailscale, ZeroTier, WireGuard (built into many routers); Home Assistant Cloud if you prefer a paid, supported option | No port forwarding to the internet |

## What it costs

| Item | Subscription route | This build |
|---|---|---|
| Alarm monitoring | Often $20–$60 a month | $0 (Alarmo) |
| Camera cloud storage | Often $5–$20 a month | $0 (local recorder) |
| Garage app features | Some makers charge yearly | $0 (ratgdo) |
| Remote access | Paid cloud options | $0 (Tailscale) |
| Hardware | Often subsidized, then locked in | One-time: radios, sensors, plugs, a switch, cameras |

The trade-off is honest: nobody calls the police for you. With alerts reaching every phone in the family within seconds, I'm comfortable making that call myself.

## What I'd tell someone starting out

- **Start with the network and the server**, not the gadgets. Everything else gets easier.
- **Buy Zigbee and Thread devices, not Wi-Fi ones**, for anything battery-powered.
- **Pair the plugs first**, sensors second.
- **Back up before you tinker**, and test a restore once.
- **Write down every fixed IP and network rule** in one place. You will forget.
- **Keep it boring:** a reliable alarm beats a clever one.

The best part isn't the money saved. It's knowing exactly how every piece works, and that it will keep working, offline, for as long as I want it to.

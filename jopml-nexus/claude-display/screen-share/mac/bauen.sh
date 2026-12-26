#!/bin/sh
set -e
cd "$(dirname "$0")"
A="build/Nexus Screen Share.app/Contents"
mkdir -p "$A/MacOS"
swiftc -O -swift-version 5 -import-objc-header VirtualDisplay.h main.swift -o "$A/MacOS/monitor"
cp Info.plist "$A/Info.plist"
codesign --force -s - "build/Nexus Screen Share.app"

#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build/browser dist-web
cp app/{main,kit,usage,memory_settings,model_settings,approvals,settings,pages,page_reader,computer_controls,preferences_data,preferences,collections,collection_schema,record_fields,record_editor,routines,routine_schedule,agenda,calendar,icons,face,tables,questions,bots,actions,mascots,view,chat,strings,client,server,access}.blood web/{advances.blood,text.blood,frame.blood,package.blood,package.lock} build/browser/
cp -R web/ui dist-web/
cp web/*.js web/*.html dist-web/
cd build/browser
blood pkg fetch
blood build bloodbot --cdylib --target wasm32-unknown-unknown --release -o ../../dist-web/surface.wasm

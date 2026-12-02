import { roverCommands } from '../commands/roverCommands.js';
import { runPython } from './pythonparser.js';
import { getCode } from './commandTerminal.js';

const directions = {
    forward: 'move_forward',
    backward: 'move_backward',
    left: 'move_left',
    right: 'move_right'
};

function sendToGodot(direction) {
    const iframe = document.getElementById('godot-frame');

    if (!iframe?.contentWindow) {
        console.error('Godot iframe not found!');
        return;
    }

    iframe.contentWindow.postMessage(
        {
            type: 'rover-control',
            direction: direction
        },
        window.location.origin
    );

    console.log('Sent to Godot:', direction);
}

export function setupRoverControls(onCommand) {
    for (const direction of Object.keys(roverCommands)) {
        const button = document.getElementById(direction);

        if (button === null) {
            continue;
        }

        button.addEventListener('click', () => {
            const command = roverCommands[direction];

            console.log('Direction:', direction);
            console.log('Command:', command);

            // Update the command terminal.
            runPython(getCode()).then((output) => {
                console.log(output);
            });
            onCommand(direction, command);
        });
    }

    let isMoving = false;

    function sendMovement(direction) {
        if (direction === 'stop') {
            if (!isMoving) return;
            isMoving = false;
        } else {
            isMoving = true;
        }

        sendToGodot(direction);
    }

    Object.entries(directions).forEach(([buttonId, direction]) => {
        const button = document.getElementById(buttonId);

        if (!button) return;

        button.addEventListener('pointerdown', (event) => {
            button.setPointerCapture(event.pointerId);
            sendMovement(direction);
        });

        const stopMove = () => sendMovement('stop');
        button.addEventListener('pointerup', stopMove);
        button.addEventListener('pointercancel', stopMove);
        button.addEventListener('lostpointercapture', stopMove);
    });

    // Stop button
    const stopButton = document.getElementById('stop');
    if (stopButton) {
        stopButton.addEventListener('click', () => sendMovement('stop'));
    }
}
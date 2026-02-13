
import React, { useState, useEffect, useRef } from 'react';
import Modal from './Modal';
import { useSchoolData } from '../hooks/useSchoolData';

interface BarcodeScannerModalProps {
    isOpen: boolean;
    onClose: () => void;
    onScanSuccess: (scannedId: string) => void;
}

const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({ isOpen, onClose, onScanSuccess }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [error, setError] = useState('');
    const { students, staff, committee } = useSchoolData();

    useEffect(() => {
        let stream: MediaStream | null = null;
        
        const startCamera = async () => {
            try {
                if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
                    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
                    if (videoRef.current) {
                        videoRef.current.srcObject = stream;
                    }
                } else {
                     setError('Your browser does not support camera access.');
                }
            } catch (err) {
                console.error("Camera access error:", err);
                setError('Could not access camera. Please check permissions.');
            }
        };

        if (isOpen) {
            startCamera();
        }

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [isOpen]);

    const simulateScan = () => {
        // In a real app, you would use a library like ZXing or QuaggaJS to detect a barcode from the video stream.
        // For this demo, we'll just pick a random ID.
        const allPeople = [...students, ...staff, ...committee];
        if (allPeople.length > 0) {
            const randomPerson = allPeople[Math.floor(Math.random() * allPeople.length)];
            onScanSuccess(randomPerson.id);
        } else {
            setError("No people available to simulate a scan.");
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Scan ID Card">
            <div className="space-y-4">
                {error ? (
                    <div className="p-4 text-center bg-red-100 text-red-700 rounded-lg">{error}</div>
                ) : (
                    <div className="relative w-full bg-black rounded-lg overflow-hidden">
                        <video ref={videoRef} playsInline autoPlay muted className="w-full h-auto" />
                        <div className="absolute inset-0 border-4 border-red-500/50" style={{
                            clipPath: 'polygon(0% 0%, 0% 100%, 25% 100%, 25% 25%, 75% 25%, 75% 75%, 25% 75%, 25% 100%, 100% 100%, 100% 0%)'
                        }}></div>
                    </div>
                )}
                <div className="p-4 bg-gray-100 dark:bg-gray-700/50 rounded-lg text-center">
                    <p className="text-sm text-gray-600 dark:text-gray-300">Point the camera at a barcode or QR code.</p>
                    <p className="text-xs text-gray-500">(Scanning is simulated for this demo)</p>
                    <button 
                        onClick={simulateScan}
                        className="mt-2 px-4 py-2 bg-indigo-500 text-white rounded-md"
                    >
                        Simulate Scan
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default BarcodeScannerModal;
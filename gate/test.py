"""Offline byte-for-byte stream tests."""
import struct
import subprocess
import sys


def frame(data):
    return struct.pack("<I", len(data)) + data


limit = 4 * 1024 * 1024
cases = [
    (0, [b' {"a":[true,false,null,-0.12E+3]}\n', '"Tiếng Việt 😀"'.encode(),
         br'"\ud83d\ude00"', br'"\\n\/\""', b'['*64+b'0'+b']'*64,
         b'0'+b' '*(limit-1)]),
    (0, [r'{"message":"Chào chị Mai!\nĐơn hàng đã sẵn sàng.\r\nTổng cộng:\t2 món."}'.encode(),
         '{"message":"Lập trình viên 👩‍💻"}'.encode(),
         '{"message":"\u200fשלום, ההזמנה שלך מוכנה."}'.encode(),
         br'"\u0009\u000a\u000D\u061c\u200e\u200f"',
         *[('"'+chr(c)+'"').encode() for c in (0x61c, 0x200e, 0x200f)]]),
    (1, [b'x'*(limit+1), b'x'*(limit*2+7)]),
    (2, [b'"\xc0\x80"', b'\xff', b'"\xed\xa0\x80"', b'"\xf4\x90\x80\x80"']),
    (3, [b'', b' ', b'01', b'1.', b'-', b'.1', b'1e+', b'NaN', b'true false',
         b'[1,]', b'{"a":}', b'{"a":0,}', b'{"a" 1}', b'"\x00"', b'null\x00',
         br'"\ud800"', br'"\udfff"', br'"\uXX00"', br'"\q"', b'"abc']),
    (4, [b'['*65+b'0'+b']'*65, b'{"k":'*65+b'0'+b'}'*65]),
    (5, [br'{"\n":1}', br'{"\t":1}', br'{"\u000d":1}', br'{"\u061c":1}',
         br'"\b"', br'"\f"', br'"\u202e"', br'"\u2066"',
         *[('{"'+chr(c)+'":1}').encode() for c in (0x61c, 0x200e, 0x200f)],
         br'"\u0000"', br'"\u009f"', br'{"\u202e":1}',
         *[('"'+chr(c)+'"').encode() for c in
           (127, 128, 159, *range(0x202a,0x202f), *range(0x2066,0x206a))]])
]
source = bytearray()
expected = bytearray()
marker = frame(b'42')
for reason, samples in cases:
    for sample in samples:
        source += frame(sample) + marker
        expected += (bytes(4)+bytes([reason]) if reason else frame(sample)) + marker

for data, want in [(source, expected), (marker+b'\x01\x00', marker),
                   (marker+frame(b'true')[:-1], marker),
                   (marker+b'\xff'*4+b'x', marker)]:
    got = subprocess.run([sys.argv[1]], input=data, stdout=subprocess.PIPE,
                         timeout=60, check=True).stdout
    if got != want:
        i = next((n for n,(a,b) in enumerate(zip(got,want)) if a != b), min(len(got),len(want)))
        raise SystemExit(f"Mismatch at {i}: {got[i:i+12]!r} expected {want[i:i+12]!r}")
print(sum(len(s) for _,s in cases), "frames with recovery and 3 truncation tests passed")

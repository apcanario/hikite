// The door between the page and lzma-rust2: bytes go in by one buffer, and come out by `out`. One instance does one work at a time.
use lzma_rust2::{Action, Lzma2Options, Lzma2Stream, Lzma2Writer, Status};
use std::cell::RefCell;
use std::io::{self, Write};

#[link(wasm_import_module = "page")]
unsafe extern "C" { fn out(at: *const u8, length: usize); }

struct Page;
impl Write for Page {
    fn write(&mut self, bytes: &[u8]) -> io::Result<usize> { unsafe { out(bytes.as_ptr(), bytes.len()) }; Ok(bytes.len()) }
    fn flush(&mut self) -> io::Result<()> { Ok(()) }
}
const ROOM: usize = 1 << 18;
thread_local! {
    static IN: RefCell<Vec<u8>> = RefCell::new(vec![0; ROOM]);
    static PACK: RefCell<Option<Lzma2Writer<Page>>> = const { RefCell::new(None) };
    static OPEN: RefCell<Option<(Lzma2Stream, Vec<u8>)>> = const { RefCell::new(None) };
}
/// Where the page writes what goes in: at most 256 KB at a time.
#[unsafe(no_mangle)]
pub extern "C" fn room() -> *mut u8 { IN.with(|b| b.borrow_mut().as_mut_ptr()) }

#[unsafe(no_mangle)]
pub extern "C" fn pack_start(level: u32, dictionary: u32) {
    let mut options = Lzma2Options::with_preset(level);
    options.lzma_options.dict_size = dictionary;
    PACK.with(|p| *p.borrow_mut() = Some(Lzma2Writer::new(Page, options)));
}
#[unsafe(no_mangle)]
pub extern "C" fn pack(length: usize) { IN.with(|b| PACK.with(|p| p.borrow_mut().as_mut().unwrap().write_all(&b.borrow()[..length]).unwrap())) }
#[unsafe(no_mangle)]
pub extern "C" fn pack_end() { PACK.with(|p| p.borrow_mut().take().unwrap().finish().unwrap()); }

#[unsafe(no_mangle)]
pub extern "C" fn open_start(dictionary: u32) { OPEN.with(|o| *o.borrow_mut() = Some((Lzma2Stream::new(dictionary), vec![0; ROOM]))) }
/// 0: it wants more. 1: this was the end. 2: the bytes are broken.
#[unsafe(no_mangle)]
pub extern "C" fn open(length: usize) -> u32 {
    IN.with(|b| OPEN.with(|o| {
        let (b, mut o) = (b.borrow(), o.borrow_mut());
        let (stream, to) = o.as_mut().unwrap();
        let mut at = 0;
        loop {
            let Ok(r) = stream.process(&b[at..length], to, Action::Run) else { return 2 };
            at += r.bytes_consumed;
            if r.bytes_produced > 0 { Page.write_all(&to[..r.bytes_produced]).unwrap(); }
            if r.status == Status::StreamEnd { return if at == length { 1 } else { 2 } }
            if r.bytes_consumed == 0 && r.bytes_produced == 0 { return if at == length { 0 } else { 2 } }
        }
    }))
}

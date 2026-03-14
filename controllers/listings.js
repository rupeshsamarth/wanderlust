const Listing = require("../models/listing");
const axios = require("axios");
const MAP_TOKEN = process.env.MAP_TOKEN;


async function geocodeLocation(location) {
  const res = await axios.get(
    `https://api.maptiler.com/geocoding/${encodeURIComponent(
      location
    )}.json?key=${MAP_TOKEN}`
  );
  return res.data.features[0].geometry;
}


//module.exports.index = async (req, res) => {
  //const allListings = await Listing.find({});
  //res.render("listings/index", { allListings }); 
//};

module.exports.index = async (req, res) => {
  try {
    const { search } = req.query;

    let query = {};

    if (search && search.trim() !== "") {
      query = {
        $or: [
          { title: { $regex: search, $options: "i" } },
          { location: { $regex: search, $options: "i" } },
          { country: { $regex: search, $options: "i" } }
        ]
      };
    }

    const allListings = await Listing.find(query);

    res.render("listings/index", {
      allListings,
      search: search || ""
    });
  } catch (err) {
    console.log(err);
    res.redirect("/listings");
  }
};

module.exports.renderNewForm = (req, res) =>{
  res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews", 
      populate: {
        path: "author",
      },
    })
    .populate("owner");
  if(!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    res.redirect("/listings");
  }
  console.log(listing);
  res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res) => {
  let url = req.file.path;
  let filename = req.file.filename;
  //  Forward Geocoding
  const geometry = await geocodeLocation(req.body.listing.location);

  //  YAHI LAGANA HAI
  console.log("LOCATION INPUT:", req.body.listing.location);
  console.log("GEOMETRY FROM API:", geometry);

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  newListing.geometry = geometry;

  await newListing.save();

  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};



module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "listing you requested for does not exist!");
    res.redirect("/listings");
  }  
  res.render("listings/edit.ejs", {listing,}); 
};

module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

  if(typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
  }
  req.flash("success", "Listing Updated!")
  res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async(req,res)=>{
  let {id} = req.params;
  let deleteListing = await Listing.findByIdAndDelete(id);
  console.log(deleteListing);
  req.flash("success", " Listing Deleted!")
  res.redirect("/listings");
};